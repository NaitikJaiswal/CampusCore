package com.campuscore.service;

import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class JavaRunnerService {

    private static final int MAX_CODE_CHARS = 20_000;
    private static final int MAX_OUTPUT_CHARS = 16_000;
    private static final long TIMEOUT_SECONDS = 5;

    private static final Pattern PUBLIC_CLASS_PATTERN =
            Pattern.compile("\\bpublic\\s+(?:final\\s+)?class\\s+([A-Za-z_][A-Za-z0-9_]*)");
    private static final Pattern ANY_CLASS_PATTERN =
            Pattern.compile("\\bclass\\s+([A-Za-z_][A-Za-z0-9_]*)");

    private static final List<String> BLOCKED_TOKENS = List.of(
            "Runtime.getRuntime",
            "ProcessBuilder",
            "System.exit",
            "java.lang.reflect",
            "java.nio.file.Files",
            "FileWriter",
            "FileOutputStream",
            "RandomAccessFile",
            "java.net.Socket",
            "java.net.ServerSocket",
            "java.net.http",
            "javax.swing",
            "java.awt"
    );

    public Map<String, Object> compileAndRun(String sourceCode, String stdinInput) {
        if (sourceCode == null || sourceCode.isBlank()) {
            throw new IllegalArgumentException("Java source code cannot be empty");
        }
        if (sourceCode.length() > MAX_CODE_CHARS) {
            throw new IllegalArgumentException("Source code exceeds 20,000 character sandbox limit");
        }
        for (String blocked : BLOCKED_TOKENS) {
            if (sourceCode.contains(blocked)) {
                return Map.of(
                        "compiled", false,
                        "exitCode", -1,
                        "stdout", "",
                        "stderr", "Sandbox policy blocked restricted API usage: " + blocked
                                + ". GUI/Socket/File-write experiments should be run locally via javac/java.",
                        "durationMs", 0L
                );
            }
        }

        // Strip package declaration for single-file sandbox execution if present
        String sanitizedSource = sourceCode.replaceFirst("(?m)^\\s*package\\s+[\\w.]+\\s*;\\s*$", "");
        String className = detectClassName(sanitizedSource);
        if (className == null) {
            throw new IllegalArgumentException("Could not find a Java class declaration in source code");
        }

        Path tempDir = null;
        long startNs = System.nanoTime();
        try {
            tempDir = Files.createTempDirectory("campuscore-java-");
            Path sourceFile = tempDir.resolve(className + ".java");
            Files.writeString(sourceFile, sanitizedSource, StandardCharsets.UTF_8);

            String javaHome = System.getProperty("java.home");
            String javacBin = Path.of(javaHome, "bin", isWindows() ? "javac.exe" : "javac").toString();
            String javaBin = Path.of(javaHome, "bin", isWindows() ? "java.exe" : "java").toString();

            ProcessResult compileRes = runProcess(
                    List.of(javacBin, "-encoding", "UTF-8", sourceFile.toString()),
                    tempDir,
                    null
            );

            if (compileRes.timedOut()) {
                return Map.of(
                        "compiled", false,
                        "exitCode", -1,
                        "stdout", "",
                        "stderr", "Compilation timed out after " + TIMEOUT_SECONDS + "s",
                        "durationMs", elapsedMs(startNs)
                );
            }

            if (compileRes.exitCode() != 0) {
                return Map.of(
                        "compiled", false,
                        "exitCode", compileRes.exitCode(),
                        "stdout", "",
                        "stderr", truncate(compileRes.stderr() + compileRes.stdout()),
                        "durationMs", elapsedMs(startNs)
                );
            }

            ProcessResult execRes = runProcess(
                    List.of(javaBin, "-Xmx64m", "-cp", tempDir.toString(), className),
                    tempDir,
                    stdinInput
            );

            String stderr = execRes.timedOut()
                    ? "Execution timed out after " + TIMEOUT_SECONDS + " seconds."
                    : truncate(execRes.stderr());

            return Map.of(
                    "compiled", true,
                    "exitCode", execRes.timedOut() ? -1 : execRes.exitCode(),
                    "stdout", truncate(execRes.stdout()),
                    "stderr", stderr,
                    "durationMs", elapsedMs(startNs)
            );
        } catch (IOException | InterruptedException ex) {
            if (ex instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            return Map.of(
                    "compiled", false,
                    "exitCode", -1,
                    "stdout", "",
                    "stderr", "Runner error: " + ex.getMessage(),
                    "durationMs", elapsedMs(startNs)
            );
        } finally {
            cleanupTempDir(tempDir);
        }
    }

    private String detectClassName(String code) {
        Matcher pub = PUBLIC_CLASS_PATTERN.matcher(code);
        if (pub.find()) {
            return pub.group(1);
        }
        Matcher any = ANY_CLASS_PATTERN.matcher(code);
        String first = null;
        while (any.find()) {
            String candidate = any.group(1);
            if (first == null) first = candidate;
            // Prefer class containing main if multiple package-private classes exist
            int idx = any.end();
            String tail = code.substring(idx);
            if (tail.contains("public static void main")) {
                first = candidate;
            }
        }
        return first;
    }

    private ProcessResult runProcess(List<String> command, Path workDir, String stdin)
            throws IOException, InterruptedException {
        ProcessBuilder pb = new ProcessBuilder(command);
        pb.directory(workDir.toFile());
        Process process = pb.start();

        if (stdin != null && !stdin.isEmpty()) {
            try (OutputStream os = process.getOutputStream()) {
                os.write(stdin.getBytes(StandardCharsets.UTF_8));
                os.flush();
            }
        } else {
            process.getOutputStream().close();
        }

        boolean finished = process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS);
        if (!finished) {
            process.destroyForcibly();
            return new ProcessResult(-1, "", "", true);
        }

        String stdout = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        String stderr = new String(process.getErrorStream().readAllBytes(), StandardCharsets.UTF_8);
        return new ProcessResult(process.exitValue(), stdout, stderr, false);
    }

    private void cleanupTempDir(Path tempDir) {
        if (tempDir == null) return;
        try (var walk = Files.walk(tempDir)) {
            walk.sorted(Comparator.reverseOrder()).forEach(path -> {
                try { Files.deleteIfExists(path); } catch (IOException ignored) {}
            });
        } catch (IOException ignored) {}
    }

    private static String truncate(String s) {
        if (s == null) return "";
        if (s.length() <= MAX_OUTPUT_CHARS) return s;
        return s.substring(0, MAX_OUTPUT_CHARS) + "\n... [output truncated at 16 KB]";
    }

    private static long elapsedMs(long startNs) {
        return Math.round((System.nanoTime() - startNs) / 1_000_000.0);
    }

    private static boolean isWindows() {
        return System.getProperty("os.name", "").toLowerCase().contains("win");
    }

    private record ProcessResult(int exitCode, String stdout, String stderr, boolean timedOut) {}
}

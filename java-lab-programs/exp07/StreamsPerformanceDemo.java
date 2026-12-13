import java.util.*;
import java.util.stream.Collectors;

/**
 * Experiment 7: Java Streams API - Student Performance Analysis
 */
record StudentScore(String usn, String name, int marks) {}

public class StreamsPerformanceDemo {
    public static void main(String[] args) {
        List<StudentScore> records = List.of(
                new StudentScore("1BG25CS001", "Aarav Sharma", 86),
                new StudentScore("1BG25CS002", "Diya Nair", 94),
                new StudentScore("1BG25CS003", "Rohan Verma", 34),
                new StudentScore("1BG25CS004", "Sneha Iyer", 78),
                new StudentScore("1BG25CS005", "Kiran Rao", 65)
        );

        long passedCount = records.stream().filter(s -> s.marks() >= 40).count();
        double avgMarks = records.stream().mapToInt(StudentScore::marks).average().orElse(0.0);
        Optional<StudentScore> topScorer = records.stream().max(Comparator.comparingInt(StudentScore::marks));
        Optional<StudentScore> lowestScorer = records.stream().min(Comparator.comparingInt(StudentScore::marks));

        List<String> aboveAverageNames = records.stream()
                .filter(s -> s.marks() > avgMarks)
                .map(StudentScore::name)
                .collect(Collectors.toList());

        System.out.println("Passed Students: " + passedCount + " / " + records.size());
        System.out.printf("Average Marks: %.2f%n", avgMarks);
        topScorer.ifPresent(s -> System.out.println("Top Scorer: " + s.name() + " (" + s.marks() + ")"));
        lowestScorer.ifPresent(s -> System.out.println("Lowest Scorer: " + s.name() + " (" + s.marks() + ")"));
        System.out.println("Above Average Students: " + aboveAverageNames);
    }
}

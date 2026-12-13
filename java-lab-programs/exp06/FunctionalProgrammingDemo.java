import java.util.*;
import java.util.function.*;

/**
 * Experiment 6: Functional Programming (Lambdas, Predicate, Function, Consumer, Supplier, Method References)
 */
public class FunctionalProgrammingDemo {
    public static void main(String[] args) {
        List<Integer> marks = Arrays.asList(42, 85, 76, 33, 91, 64);

        // Predicate: tests a condition
        Predicate<Integer> isPassed = m -> m >= 40;

        // Function: transforms Integer -> String grade
        Function<Integer, String> toGrade = m -> m >= 85 ? "O" : (m >= 70 ? "A+" : (m >= 40 ? "P" : "F"));

        // Consumer: performs an action on each element
        Consumer<String> printer = System.out::println; // Method reference

        // Supplier: generates a value on demand
        Supplier<String> banner = () -> "=== CampusOne Functional Marks Report ===";

        printer.accept(banner.get());
        marks.stream()
                .filter(isPassed)
                .map(m -> "Marks: " + m + " -> Grade: " + toGrade.apply(m))
                .forEach(printer);
    }
}

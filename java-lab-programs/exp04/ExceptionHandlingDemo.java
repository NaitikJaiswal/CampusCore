/**
 * Experiment 4: Built-in Exceptions and User-Defined Custom Exceptions
 */
class InvalidMarksException extends Exception {
    public InvalidMarksException(String message) {
        super(message);
    }
}

class InvalidAttendanceException extends Exception {
    public InvalidAttendanceException(String message) {
        super(message);
    }
}

public class ExceptionHandlingDemo {
    static void validateMarks(int marks) throws InvalidMarksException {
        if (marks < 0 || marks > 100) {
            throw new InvalidMarksException("Marks " + marks + " out of valid range [0..100].");
        }
        System.out.println("Valid marks recorded: " + marks);
    }

    static void validateAttendance(double pct) throws InvalidAttendanceException {
        if (pct < 0 || pct > 100) {
            throw new InvalidAttendanceException("Attendance " + pct + "% is invalid.");
        }
        System.out.println("Valid attendance recorded: " + pct + "%");
    }

    public static void main(String[] args) {
        try {
            validateMarks(88);
            validateMarks(115); // triggers custom exception
        } catch (InvalidMarksException e) {
            System.out.println("Caught Custom Exception: " + e.getMessage());
        } finally {
            System.out.println("Marks validation block completed.");
        }

        try {
            validateAttendance(-5.0);
        } catch (InvalidAttendanceException | ArithmeticException e) {
            System.out.println("Caught Exception: " + e.getMessage());
        }
    }
}

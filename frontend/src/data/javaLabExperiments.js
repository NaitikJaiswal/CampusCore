export const JAVA_LAB_EXPERIMENTS = [
  {
    number: 1,
    title: 'Toolchain, Classes, Objects and Constructors',
    category: 'OOP Basics',
    executionMode: 'Standalone Console (Java 27)',
    fileName: 'CubeDemo.java',
    shortDesc: 'Understand JDK 21 compilation, class blueprints, object instantiation, constructor overloading, and this() chaining using the Cube example.',
    concepts: ['Java 27 Toolchain', 'Classes & Objects', 'Fields & Methods', 'Constructor Overloading', 'this() Chaining'],
    aim: 'To understand the Java 27 toolchain (javac/java) and demonstrate classes, objects, fields, methods, constructor overloading, and constructor chaining using this() via the Cube class.',
    explanation: 'A class is a blueprint (like an architectural plan), while an object is a real instance created in memory using the new keyword. Constructors are special methods with the same name as the class that run automatically when an object is created to initialize its fields. Constructor overloading lets you create objects in multiple ways (e.g., default unit cube, single-side cube, or 3-dimension box), and this(...) delegates initialization from one constructor to another to avoid duplicate code.',
    terminology: [
      { term: 'Class', def: 'A template defining fields (data) and methods (behavior).' },
      { term: 'Object', def: 'A concrete instance of a class allocated on the heap via new.' },
      { term: 'Constructor', def: 'A special initializer block with no return type, matching the class name.' },
      { term: 'this()', def: 'Calls another overloaded constructor within the same class (must be the first statement).' }
    ],
    whyUseful: 'Prevents uninitialized objects, eliminates duplicate initialization logic, and lets callers construct objects with sensible defaults.',
    steps: [
      'Define the Cube class with private double fields: length, breadth, height.',
      'Write a 3-parameter constructor Cube(length, breadth, height) that assigns all fields.',
      'Write a 1-parameter constructor Cube(side) that calls this(side, side, side).',
      'Write a no-arg constructor Cube() that calls this(1.0).',
      'Add volume() and displayInfo() methods, then instantiate all three variants in main().'
    ],
    flowchart: ['Start main()', 'new Cube() -> this(1.0) -> this(1,1,1)', 'new Cube(4.0) -> this(4,4,4)', 'new Cube(3,4,5) -> assign fields', 'Compute volume() & print', 'End'],
    code: `class Cube {
    private double length;
    private double breadth;
    private double height;

    public Cube() {
        this(1.0);
        System.out.println("Default constructor called -> unit cube created.");
    }

    public Cube(double side) {
        this(side, side, side);
        System.out.println("Single-parameter constructor called -> side = " + side);
    }

    public Cube(double length, double breadth, double height) {
        this.length = length;
        this.breadth = breadth;
        this.height = height;
    }

    public double volume() {
        return length * breadth * height;
    }

    public void displayInfo(String label) {
        System.out.printf("%s [%.1f x %.1f x %.1f] -> Volume = %.2f%n",
                label, length, breadth, height, volume());
    }
}

public class CubeDemo {
    public static void main(String[] args) {
        Cube unitCube = new Cube();
        unitCube.displayInfo("Unit Cube");

        Cube squareCube = new Cube(4.0);
        squareCube.displayInfo("Cube(4)");

        Cube customBox = new Cube(3.0, 4.0, 5.0);
        customBox.displayInfo("Cuboid(3,4,5)");
    }
}`,
    codeBlocks: [
      { title: 'Fields & Encapsulation', detail: 'length, breadth, and height are private so external code cannot set negative or inconsistent dimensions directly.' },
      { title: 'Constructor Chaining with this()', detail: 'Cube() calls Cube(double), which in turn calls Cube(double, double, double). All field assignments live in one place.' },
      { title: 'Object Instantiation in main()', detail: 'Each new Cube(...) allocates a separate object in memory and runs the matching overloaded constructor.' }
    ],
    sampleInput: 'No user input required (hardcoded dimensions: default, 4.0, and 3.0 x 4.0 x 5.0).',
    expectedOutput: `Default constructor called -> unit cube created.
Unit Cube [1.0 x 1.0 x 1.0] -> Volume = 1.00
Single-parameter constructor called -> side = 4.0
Cube(4) [4.0 x 4.0 x 4.0] -> Volume = 64.00
Cuboid(3,4,5) [3.0 x 4.0 x 5.0] -> Volume = 60.00`,
    compileRun: 'cd java-lab-programs/exp01\njavac CubeDemo.java\njava CubeDemo',
    commonErrors: [
      { error: 'call to this must be first statement in constructor', fix: 'Move this(...) to line 1 inside the constructor body before any System.out.println.' },
      { error: 'Class names are case-sensitive', fix: 'Save the file as CubeDemo.java matching public class CubeDemo.' }
    ],
    viva: [
      { q: 'What is the difference between this and this()?', a: 'this refers to the current object instance; this() invokes another overloaded constructor in the same class.' },
      { q: 'Does a constructor have a return type?', a: 'No, not even void. If you add void, Java treats it as a regular method.' },
      { q: 'What happens if you define a parameterized constructor without a default one?', a: 'Java no longer generates the automatic no-arg constructor, so new Cube() would fail to compile unless explicitly defined.' }
    ],
    realWorld: 'E-commerce product models, banking accounts, and CAD geometry objects use overloaded constructors to support both quick defaults and full configurations.',
    erpConnection: 'In CampusCore, entities like Student, MarkRecord, and Announcement use overloaded constructors and this(...) chaining (e.g., Assignment and Announcement constructors in backend/src/main/java/com/CampusCore/model/).'
  },
  {
    number: 2,
    title: 'Method Overloading and Overriding',
    category: 'Polymorphism',
    executionMode: 'Standalone Console (Java 27)',
    fileName: 'PolymorphismDemo.java',
    shortDesc: 'Demonstrate compile-time polymorphism (overloading) and runtime polymorphism (overriding) using Person, Student, and Faculty classes.',
    concepts: ['Compile-time Polymorphism', 'Runtime Polymorphism', 'Inheritance', 'Method Signatures', '@Override'],
    aim: 'To demonstrate method overloading (compile-time polymorphism) and method overriding (runtime polymorphism) using an inheritance hierarchy.',
    explanation: 'Polymorphism means "many forms". Method Overloading happens in the same class when multiple methods share the same name but have different parameter lists (resolved by the compiler). Method Overriding happens across a parent-child inheritance hierarchy when a subclass provides its own implementation of a parent method (resolved at runtime based on the actual object type).',
    terminology: [
      { term: 'Overloading', def: 'Same method name, different parameter count or types in the same class.' },
      { term: 'Overriding', def: 'Redefining a parent class method in a subclass with the exact same signature.' },
      { term: '@Override', def: 'Annotation that asks the compiler to verify you are truly overriding a superclass method.' }
    ],
    whyUseful: 'Allows clean, readable APIs (overloading) and extensible systems where new subclasses plug into existing code without modifying callers (overriding).',
    steps: [
      'Create a parent class Person with name, id, getRoleSummary(), and two overloaded sendAlert() methods.',
      'Create StudentMember and FacultyMember extending Person using extends.',
      'Override getRoleSummary() in both subclasses with @Override.',
      'Store subclass objects in Person references and observe runtime dispatch.'
    ],
    flowchart: ['Person p1 = new StudentMember(...)', 'Person p2 = new FacultyMember(...)', 'p1.getRoleSummary() -> Student version', 'p2.getRoleSummary() -> Faculty version', 'p1.sendAlert(msg) vs p2.sendAlert(msg, 1)'],
    code: `class Person {
    protected String name;
    protected String id;

    public Person(String name, String id) {
        this.name = name;
        this.id = id;
    }

    public String getRoleSummary() {
        return "Person: " + name + " (" + id + ")";
    }

    public void sendAlert(String message) {
        System.out.println("[Alert to " + name + "]: " + message);
    }

    public void sendAlert(String message, int priority) {
        System.out.println("[Priority-" + priority + " Alert to " + name + "]: " + message);
    }
}

class StudentMember extends Person {
    private int semester;
    public StudentMember(String name, String usn, int semester) {
        super(name, usn);
        this.semester = semester;
    }
    @Override
    public String getRoleSummary() {
        return "Student: " + name + " | USN: " + id + " | Sem: " + semester;
    }
}

class FacultyMember extends Person {
    private String department;
    public FacultyMember(String name, String facultyId, String department) {
        super(name, facultyId);
        this.department = department;
    }
    @Override
    public String getRoleSummary() {
        return "Faculty: " + name + " | ID: " + id + " | Dept: " + department;
    }
}

public class PolymorphismDemo {
    public static void main(String[] args) {
        Person p1 = new StudentMember("Aarav Sharma", "1BG25CS001", 3);
        Person p2 = new FacultyMember("Prof. Ananya Deshmukh", "FAC-CSE-01", "CSE");
        System.out.println(p1.getRoleSummary());
        System.out.println(p2.getRoleSummary());
        p1.sendAlert("Java Lab 2 due tomorrow.");
        p2.sendAlert("Submit IA-1 marks", 1);
    }
}`,
    codeBlocks: [
      { title: 'Overloaded sendAlert()', detail: 'Two methods named sendAlert with (String) and (String, int) parametersâ€”chosen at compile time.' },
      { title: 'Overridden getRoleSummary()', detail: 'Both subclasses redefine getRoleSummary(). At runtime, JVM calls the version matching the actual object.' }
    ],
    sampleInput: 'Preconfigured StudentMember and FacultyMember objects.',
    expectedOutput: `Student: Aarav Sharma | USN: 1BG25CS001 | Sem: 3
Faculty: Prof. Ananya Deshmukh | ID: FAC-CSE-01 | Dept: CSE
[Alert to Aarav Sharma]: Java Lab 2 due tomorrow.
[Priority-1 Alert to Prof. Ananya Deshmukh]: Submit IA-1 marks`,
    compileRun: 'cd java-lab-programs/exp02\njavac PolymorphismDemo.java\njava PolymorphismDemo',
    commonErrors: [
      { error: 'method does not override or implement a method from a supertype', fix: 'Check spelling and parameter types of the overridden method.' },
      { error: 'Changing only return type for overloading', fix: 'Overloading requires different parameter types/counts, not just a different return type.' }
    ],
    viva: [
      { q: 'Can static methods be overridden?', a: 'No, static methods belong to the class and are hidden, not overridden.' },
      { q: 'What is super() used for?', a: 'Calling the immediate parent class constructor from the subclass constructor.' }
    ],
    realWorld: 'Payment gateways, UI widget toolkits, and notification engines use polymorphism so one interface handles many concrete implementations.',
    erpConnection: 'CampusCore shares a base User identity across Student, Faculty, and Admin roles while rendering role-specific dashboards and permissions.'
  },
  {
    number: 3,
    title: 'Packages, Interfaces and Dynamic Polymorphism',
    category: 'Abstraction',
    executionMode: 'Standalone Console (Java 27)',
    fileName: 'PackagesAndInterfacesDemo.java',
    shortDesc: 'Organize code into packages, implement multiple interfaces, and achieve dynamic method dispatch.',
    concepts: ['Packages', 'Imports', 'Interfaces', 'Multiple Interfaces', 'Dynamic Method Dispatch'],
    aim: 'To create custom Java packages, define and implement multiple interfaces, and demonstrate dynamic method dispatch.',
    explanation: 'A package groups related classes and prevents naming conflicts (just like folders on your computer). An interface defines a contract of methods without forcing a specific class hierarchy. A class can implement multiple interfaces (e.g., Notifier and Auditable) and be referenced via an interface variable for dynamic method dispatch.',
    terminology: [
      { term: 'package', def: 'Namespace declaration at the top of a Java file matching its directory path.' },
      { term: 'interface', def: 'A pure contract specifying abstract methods a class must implement.' },
      { term: 'Dynamic Dispatch', def: 'Resolving which concrete implementation method runs at runtime through an interface reference.' }
    ],
    whyUseful: 'Decouples business logic from specific delivery channels (Email, SMS, Push) and keeps large projects modular.',
    steps: [
      'Create package CampusCore.lab with Notifier.java.',
      'Import CampusCore.lab.Notifier in PackagesAndInterfacesDemo.java.',
      'Implement both Notifier and Auditable in EmailNotifier.',
      'Loop over a Notifier[] array to trigger dynamic dispatch.'
    ],
    flowchart: ['Notifier[] channels', 'Loop channel', 'EmailNotifier -> send() + logAudit()', 'SmsNotifier -> send()', 'End'],
    code: `// File 1: CampusCore/lab/Notifier.java
package CampusCore.lab;
public interface Notifier {
    void send(String recipient, String message);
}

// File 2: PackagesAndInterfacesDemo.java
import CampusCore.lab.Notifier;

interface Auditable {
    void logAudit(String action);
}

class EmailNotifier implements Notifier, Auditable {
    @Override
    public void send(String recipient, String message) {
        System.out.println("[EMAIL] To: " + recipient + " | Body: " + message);
        logAudit("EMAIL_SENT");
    }
    @Override
    public void logAudit(String action) {
        System.out.println("  -> Audit Log: " + action);
    }
}

class SmsNotifier implements Notifier {
    @Override
    public void send(String recipient, String message) {
        System.out.println("[SMS] To: " + recipient + " | Text: " + message);
    }
}

public class PackagesAndInterfacesDemo {
    public static void main(String[] args) {
        Notifier[] channels = { new EmailNotifier(), new SmsNotifier() };
        for (Notifier channel : channels) {
            channel.send("aarav.sharma@CampusCore.edu", "Attendance updated for 1BAIL306.");
        }
    }
}`,
    codeBlocks: [
      { title: 'Package Declaration & Import', detail: 'Notifier lives in CampusCore/lab/Notifier.java and is imported by the main demo.' },
      { title: 'Multiple Interface Implementation', detail: 'EmailNotifier implements both Notifier and Auditable, overcoming Javaâ€™s single-class-inheritance limit.' }
    ],
    sampleInput: 'Array of EmailNotifier and SmsNotifier.',
    expectedOutput: `[EMAIL] To: aarav.sharma@CampusCore.edu | Body: Attendance updated for 1BAIL306.
  -> Audit Log: EMAIL_SENT
[SMS] To: aarav.sharma@CampusCore.edu | Text: Attendance updated for 1BAIL306.`,
    compileRun: 'cd java-lab-programs/exp03\njavac CampusCore\\lab\\Notifier.java PackagesAndInterfacesDemo.java\njava PackagesAndInterfacesDemo',
    commonErrors: [
      { error: 'package CampusCore.lab does not exist', fix: 'Compile from the exp03 root folder so javac finds CampusCore/lab/Notifier.java.' }
    ],
    viva: [
      { q: 'Can a class implement multiple interfaces?', a: 'Yes, separated by commas: class A implements X, Y.' },
      { q: 'Are interface methods public by default?', a: 'Yes, abstract methods in an interface are implicitly public.' }
    ],
    realWorld: 'Spring Boot services, JDBC drivers (Connection, PreparedStatement), and payment SDKs all rely on interfaces.',
    erpConnection: 'CampusCore separates packages into com.CampusCore.model, repository, security, and controller, and implements Spring Security interfaces like UserDetailsService.'
  },
  {
    number: 4,
    title: 'Built-in and User-defined Exceptions',
    category: 'Error Handling',
    executionMode: 'Standalone Console (Java 27)',
    fileName: 'ExceptionHandlingDemo.java',
    shortDesc: 'Handle invalid marks and attendance safely using try, catch, finally, throw, throws, and custom exceptions.',
    concepts: ['try-catch-finally', 'Multiple Catch', 'throw & throws', 'Custom Exceptions', 'Checked Exceptions'],
    aim: 'To demonstrate built-in exceptions and user-defined custom exceptions for validating marks and attendance.',
    explanation: 'Exceptions represent unexpected errors at runtime (like invalid input or division by zero). Instead of crashing the whole program, Java lets you throw an exception when a rule is violated, declare it with throws, and handle it gracefully inside try-catch-finally blocks.',
    terminology: [
      { term: 'throw', def: 'Explicitly raises an exception object at runtime.' },
      { term: 'throws', def: 'Declares in a method signature that it may pass an exception to its caller.' },
      { term: 'finally', def: 'Block that always runs whether an exception occurred or not (ideal for cleanup).' }
    ],
    whyUseful: 'Keeps applications resilient, gives users clear error messages instead of crashes, and guarantees resource cleanup.',
    steps: [
      'Extend Exception to create InvalidMarksException and InvalidAttendanceException.',
      'Write validation methods that throw these custom exceptions when values are out of [0..100].',
      'Wrap calls in try-catch-finally blocks and inspect the caught messages.'
    ],
    flowchart: ['Call validateMarks(115)', '115 > 100 -> throw InvalidMarksException', 'catch(InvalidMarksException)', 'finally block executes', 'End'],
    code: `class InvalidMarksException extends Exception {
    public InvalidMarksException(String message) { super(message); }
}

class InvalidAttendanceException extends Exception {
    public InvalidAttendanceException(String message) { super(message); }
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
            validateMarks(115);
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
}`,
    codeBlocks: [
      { title: 'Custom Exception Classes', detail: 'Extending Exception creates checked exceptions that callers must handle or declare.' },
      { title: 'Multi-catch & finally', detail: 'catch (A | B e) handles multiple exception types cleanly, while finally always runs.' }
    ],
    sampleInput: 'validateMarks(88), validateMarks(115), validateAttendance(-5.0).',
    expectedOutput: `Valid marks recorded: 88
Caught Custom Exception: Marks 115 out of valid range [0..100].
Marks validation block completed.
Caught Exception: Attendance -5.0% is invalid.`,
    compileRun: 'cd java-lab-programs/exp04\njavac ExceptionHandlingDemo.java\njava ExceptionHandlingDemo',
    commonErrors: [
      { error: 'unreported exception; must be caught or declared to be thrown', fix: 'Add throws InvalidMarksException to the calling method or wrap in try-catch.' }
    ],
    viva: [
      { q: 'Difference between checked and unchecked exceptions?', a: 'Checked exceptions (extending Exception) are checked at compile time; unchecked (extending RuntimeException) occur at runtime.' },
      { q: 'When does finally NOT run?', a: 'Only if System.exit() is called or the JVM crashes/loses power.' }
    ],
    realWorld: 'Form validation, banking transaction rollbacks, and REST API error handlers.',
    erpConnection: 'CampusCore uses GlobalExceptionHandler (@RestControllerAdvice) to catch IllegalArgumentException, AccessDeniedException, and NoSuchElementException and return clean HTTP 400/403/404 JSON.'
  },
  {
    number: 5,
    title: 'Generics and Collections Framework',
    category: 'Collections',
    executionMode: 'Standalone Console (Java 27)',
    fileName: 'GenericsCollectionsDemo.java',
    shortDesc: 'Achieve type safety with Generic classes and master ArrayList, LinkedList, HashSet, and HashMap.',
    concepts: ['Generics <T>', 'Type Safety', 'ArrayList', 'LinkedList', 'HashSet', 'HashMap'],
    aim: 'To implement a generic container class and demonstrate ArrayList, LinkedList, HashSet, and HashMap operations.',
    explanation: 'Generics (<T>) let you write classes and methods that work with any type while catching type mismatches at compile time. The Java Collections Framework provides ready-made, high-performance data structures: ArrayList (fast random access), LinkedList (fast insertions/removals), HashSet (unique items), and HashMap (key-value pairs).',
    terminology: [
      { term: 'Generics <T>', def: 'Parameterized types that enforce compile-time type safety without casting.' },
      { term: 'List', def: 'Ordered collection allowing duplicates (ArrayList, LinkedList).' },
      { term: 'Set', def: 'Collection that automatically prevents duplicate elements (HashSet).' },
      { term: 'Map', def: 'Key-value dictionary for fast O(1) lookups by key (HashMap).' }
    ],
    whyUseful: 'Replaces error-prone raw arrays and Object casts with clean, type-safe, resizable data structures.',
    steps: [
      'Define generic class DataBox<T> wrapping an ArrayList<T>.',
      'Sort USNs using Collections.sort().',
      'Demonstrate LinkedList addFirst(), HashSet deduplication, and HashMap lookup.'
    ],
    flowchart: ['DataBox<String> add USNs', 'Collections.sort(ArrayList)', 'LinkedList addFirst()', 'HashSet removes duplicate CSE', 'HashMap lookup by USN'],
    code: `import java.util.*;

class DataBox<T> {
    private final List<T> items = new ArrayList<>();
    public void add(T item) { items.add(item); }
    public List<T> getAll() { return Collections.unmodifiableList(items); }
}

public class GenericsCollectionsDemo {
    public static void main(String[] args) {
        DataBox<String> usnBox = new DataBox<>();
        usnBox.add("1BG25CS003");
        usnBox.add("1BG25CS001");
        usnBox.add("1BG25CS002");

        List<String> sortedUsns = new ArrayList<>(usnBox.getAll());
        Collections.sort(sortedUsns);
        System.out.println("Sorted USNs (ArrayList): " + sortedUsns);

        LinkedList<String> labQueue = new LinkedList<>(sortedUsns);
        labQueue.addFirst("1BG25CS000");
        System.out.println("Lab Queue (LinkedList): " + labQueue);

        Set<String> departments = new HashSet<>(Arrays.asList("CSE", "ISE", "CSE", "ECE"));
        System.out.println("Unique Departments (HashSet): " + departments);

        Map<String, String> directory = new HashMap<>();
        directory.put("1BG25CS001", "Aarav Sharma");
        directory.put("1BG25CS002", "Diya Nair");
        System.out.println("HashMap Lookup 1BG25CS001: " + directory.get("1BG25CS001"));
    }
}`,
    codeBlocks: [
      { title: 'Generic DataBox<T>', detail: 'Ensures only String values can be added to DataBox<String>â€”adding an Integer fails at compile time.' },
      { title: 'Collection Implementations', detail: 'Shows sorted ArrayList, LinkedList queue insertion, HashSet uniqueness, and HashMap key-value lookup.' }
    ],
    sampleInput: 'USNs 1BG25CS003, 001, 002; Departments CSE, ISE, CSE, ECE.',
    expectedOutput: `Sorted USNs (ArrayList): [1BG25CS001, 1BG25CS002, 1BG25CS003]
Lab Queue (LinkedList): [1BG25CS000, 1BG25CS001, 1BG25CS002, 1BG25CS003]
Unique Departments (HashSet): [CSE, ECE, ISE]
HashMap Lookup 1BG25CS001: Aarav Sharma`,
    compileRun: 'cd java-lab-programs/exp05\njavac GenericsCollectionsDemo.java\njava GenericsCollectionsDemo',
    commonErrors: [
      { error: 'Type argument cannot be of primitive type (List<int>)', fix: 'Use wrapper classes like List<Integer> instead of List<int>.' }
    ],
    viva: [
      { q: 'ArrayList vs LinkedList?', a: 'ArrayList uses a dynamic array (O(1) get); LinkedList uses doubly-linked nodes (fast head/tail insertion).' },
      { q: 'How does HashSet avoid duplicates?', a: 'It uses hashCode() and equals() backed by an internal HashMap.' }
    ],
    realWorld: 'In-memory caches, shopping carts, leaderboards, and user directories.',
    erpConnection: 'CampusCore uses List<Student>, Map<Long, String>, and Set<String> (e.g., ALLOWED_EXTENSIONS in AssignmentController) across every module.'
  },
  {
    number: 6,
    title: 'Functional Programming',
    category: 'Lambdas',
    executionMode: 'Standalone Console (Java 27)',
    fileName: 'FunctionalProgrammingDemo.java',
    shortDesc: 'Use lambda expressions, method references, Predicate, Function, Consumer, and Supplier on student marks.',
    concepts: ['Functional Interfaces', 'Lambda Expressions', 'Method References', 'Predicate', 'Function', 'Consumer', 'Supplier'],
    aim: 'To demonstrate functional programming in Java using lambdas, method references, and built-in functional interfaces.',
    explanation: 'A functional interface has exactly one abstract method. Lambda expressions let you pass behavior (functions) as concise inline blocks instead of writing verbose anonymous classes. Java provides standard functional interfaces in java.util.function: Predicate<T> (returns boolean), Function<T,R> (transforms T to R), Consumer<T> (consumes T), and Supplier<T> (produces T).',
    terminology: [
      { term: 'Lambda', def: 'Concise anonymous function: (params) -> expression.' },
      { term: 'Predicate<T>', def: 'Takes T, returns boolean (used for filtering).' },
      { term: 'Function<T,R>', def: 'Takes T, returns R (used for mapping/transforming).' },
      { term: 'Method Reference', def: 'Shorthand like System.out::println when a lambda just calls an existing method.' }
    ],
    whyUseful: 'Makes data-processing pipelines concise, declarative, and easy to read.',
    steps: [
      'Create Predicate<Integer> isPassed for marks >= 40.',
      'Create Function<Integer, String> toGrade to map marks to letter grades.',
      'Use Consumer<String> printer = System.out::println and Supplier<String> banner.',
      'Chain them together on a list of marks.'
    ],
    flowchart: ['Marks List', 'filter(Predicate isPassed)', 'map(Function toGrade)', 'forEach(Consumer printer)'],
    code: `import java.util.*;
import java.util.function.*;

public class FunctionalProgrammingDemo {
    public static void main(String[] args) {
        List<Integer> marks = Arrays.asList(42, 85, 76, 33, 91, 64);

        Predicate<Integer> isPassed = m -> m >= 40;
        Function<Integer, String> toGrade = m -> m >= 85 ? "O" : (m >= 70 ? "A+" : (m >= 40 ? "P" : "F"));
        Consumer<String> printer = System.out::println;
        Supplier<String> banner = () -> "=== CampusCore Functional Marks Report ===";

        printer.accept(banner.get());
        marks.stream()
                .filter(isPassed)
                .map(m -> "Marks: " + m + " -> Grade: " + toGrade.apply(m))
                .forEach(printer);
    }
}`,
    codeBlocks: [
      { title: 'Built-in Functional Interfaces', detail: 'Predicate, Function, Consumer, and Supplier each represent a single reusable behavior.' },
      { title: 'Method Reference System.out::println', detail: 'Replaces s -> System.out.println(s) with a clean reference.' }
    ],
    sampleInput: 'Marks: [42, 85, 76, 33, 91, 64]',
    expectedOutput: `=== CampusCore Functional Marks Report ===
Marks: 42 -> Grade: P
Marks: 85 -> Grade: O
Marks: 76 -> Grade: A+
Marks: 91 -> Grade: O
Marks: 64 -> Grade: P`,
    compileRun: 'cd java-lab-programs/exp06\njavac FunctionalProgrammingDemo.java\njava FunctionalProgrammingDemo',
    commonErrors: [
      { error: 'local variables referenced from a lambda expression must be final or effectively final', fix: 'Do not reassign outer local variables inside a lambda.' }
    ],
    viva: [
      { q: 'What annotation marks a functional interface?', a: '@FunctionalInterface, which ensures at most one abstract method.' },
      { q: 'Difference between Consumer and Supplier?', a: 'Consumer takes an input and returns void; Supplier takes no input and returns a value.' }
    ],
    realWorld: 'Event callbacks, validation rules, and data transformation pipelines.',
    erpConnection: 'CampusCore controllers use lambdas everywhere for filtering students, mapping DTOs, and throwing exceptions via orElseThrow().'
  },
  {
    number: 7,
    title: 'Streams API: Student Performance Analysis',
    category: 'Streams',
    executionMode: 'Interactive Live ERP + Standalone Console',
    fileName: 'StreamsPerformanceDemo.java',
    shortDesc: 'Analyze student marks using filter(), map(), count(), max(), min(), average(), and Collectorsâ€”connected to live CampusCore H2 marks.',
    concepts: ['Java Streams', 'filter()', 'mapToInt()', 'average()', 'max() & min()', 'Collectors'],
    aim: 'To analyze student performance using Java Streams API (filter, map, count, max, min, average, Collectors) and connect it to CampusCore ERP.',
    explanation: 'A Stream is a pipeline of operations on a collection. Intermediate operations like filter() and map() are lazy (they only describe the pipeline), while terminal operations like count(), average(), max(), min(), and collect() execute the pipeline and produce a result.',
    terminology: [
      { term: 'Stream', def: 'A sequence of elements supporting sequential and parallel aggregate operations.' },
      { term: 'Intermediate Op', def: 'Returns a new Stream (filter, map, sorted) without executing until a terminal op runs.' },
      { term: 'Terminal Op', def: 'Produces a final value or side effect (count, average, max, collect, forEach).' }
    ],
    whyUseful: 'Replaces nested for-loops and temporary variables with concise, declarative analytics.',
    steps: [
      'Create a list of StudentScore records.',
      'Count passed students (>= 40) using filter().count().',
      'Compute average marks using mapToInt().average().',
      'Find top and lowest scorers with max() and min().',
      'Collect above-average student names with Collectors.toList().'
    ],
    flowchart: ['StudentScore List', 'stream()', 'filter / mapToInt', 'average / max / min / count', 'Print Analytics'],
    code: `import java.util.*;
import java.util.stream.Collectors;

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
}`,
    codeBlocks: [
      { title: 'Numeric Aggregation with mapToInt()', detail: 'Converts Stream<StudentScore> to IntStream so average() runs without boxing overhead.' },
      { title: 'Comparator.comparingInt()', detail: 'Finds max and min scorers cleanly without manual loops.' }
    ],
    sampleInput: '5 StudentScore records (86, 94, 34, 78, 65).',
    expectedOutput: `Passed Students: 4 / 5
Average Marks: 71.40
Top Scorer: Diya Nair (94)
Lowest Scorer: Rohan Verma (34)
Above Average Students: [Aarav Sharma, Diya Nair, Sneha Iyer]`,
    compileRun: 'cd java-lab-programs/exp07\njavac StreamsPerformanceDemo.java\njava StreamsPerformanceDemo',
    commonErrors: [
      { error: 'stream has already been operated upon or closed', fix: 'Create a fresh .stream() for each terminal operation.' }
    ],
    viva: [
      { q: 'Can a Stream be reused after a terminal operation?', a: 'No, Streams are single-use. Call collection.stream() again.' },
      { q: 'What does Optional prevent?', a: 'NullPointerException when max() or average() runs on an empty stream.' }
    ],
    realWorld: 'Analytics dashboards, financial reporting, and log filtering.',
    erpConnection: 'Live in CampusCore! Click "Run Live ERP Streams Analysis" in the Output tab to run Java Streams directly on the H2 marks table.'
  },
  {
    number: 8,
    title: 'Multithreaded Application with Three Threads',
    category: 'Concurrency',
    executionMode: 'Standalone Console (Java 27)',
    fileName: 'ThreeThreadDemo.java',
    shortDesc: 'Coordinate NumberGenerator, SquareCalculator (even), and CubeCalculator (odd) using synchronized, wait(), and notifyAll().',
    concepts: ['Threads', 'synchronized', 'wait() & notifyAll()', 'Thread Lifecycle', 'Daemon Threads'],
    aim: 'To implement a three-thread producer-consumer pipeline where Thread 1 generates 10 random numbers, Thread 2 squares even numbers, and Thread 3 cubes odd numbers.',
    explanation: 'When multiple threads share data, race conditions can occur. Putting synchronized on SharedNumber methods ensures only one thread enters at a time. wait() pauses a worker until a matching number is ready, and notifyAll() wakes waiting threads whenever state changes. A daemon monitor runs in the background and exits automatically when user threads finish.',
    terminology: [
      { term: 'synchronized', def: 'Acquires the object monitor lock so only one thread executes the method at a time.' },
      { term: 'wait()', def: 'Releases the lock and pauses the current thread until another thread calls notifyAll().' },
      { term: 'Daemon Thread', def: 'A background helper thread that does not prevent the JVM from exiting.' }
    ],
    whyUseful: 'Enables concurrent background processing, responsive servers, and safe producer-consumer queues.',
    steps: [
      'Create SharedNumber with synchronized produce(), finish(), and consumeIfMatches().',
      'Thread 1 (NumberGenerator) produces 10 random numbers, sleeping 1000ms each.',
      'Thread 2 (SquareCalculator) wakes on even numbers and prints n^2.',
      'Thread 3 (CubeCalculator) wakes on odd numbers and prints n^3.',
      'Signal finish() after 10 numbers and join() all three threads.'
    ],
    flowchart: ['Generator produces n', 'notifyAll()', 'n is Even? -> SquareCalculator prints n^2', 'n is Odd? -> CubeCalculator prints n^3', 'After 10 numbers -> finish()'],
    code: `import java.util.Random;

class SharedNumber {
    private int number;
    private boolean available = false;
    private boolean finished = false;

    public synchronized void produce(int value) throws InterruptedException {
        while (available) wait();
        this.number = value;
        this.available = true;
        System.out.println("[Generator] Produced: " + value);
        notifyAll();
    }

    public synchronized void finish() {
        this.finished = true;
        notifyAll();
    }

    public synchronized Integer consumeIfMatches(boolean expectEven) throws InterruptedException {
        while (!finished && (!available || (number % 2 == 0) != expectEven)) {
            wait();
        }
        if (finished && !available) return null;
        int val = this.number;
        this.available = false;
        notifyAll();
        return val;
    }
}

public class ThreeThreadDemo {
    public static void main(String[] args) throws InterruptedException {
        SharedNumber shared = new SharedNumber();
        Thread generator = new Thread(() -> {
            Random rand = new Random();
            try {
                for (int i = 1; i <= 10; i++) {
                    shared.produce(rand.nextInt(50) + 1);
                    Thread.sleep(1000);
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            finally { shared.finish(); }
        });
        Thread squareWorker = new Thread(() -> {
            try {
                while (true) {
                    Integer val = shared.consumeIfMatches(true);
                    if (val == null) break;
                    System.out.println("  [SquareCalculator] " + val + "^2 = " + (val * val));
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        Thread cubeWorker = new Thread(() -> {
            try {
                while (true) {
                    Integer val = shared.consumeIfMatches(false);
                    if (val == null) break;
                    System.out.println("  [CubeCalculator]   " + val + "^3 = " + (val * val * val));
                }
            } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        generator.start(); squareWorker.start(); cubeWorker.start();
        generator.join(); squareWorker.join(); cubeWorker.join();
        System.out.println("All 10 numbers processed. Main thread exiting.");
    }
}`,
    codeBlocks: [
      { title: 'while() Guard around wait()', detail: 'Always use while() rather than if() with wait() to guard against spurious wakeups and ensure the condition still holds.' },
      { title: 'Clean Termination', detail: 'finish() sets finished=true and calls notifyAll() so both workers exit cleanly after 10 numbers.' }
    ],
    sampleInput: '10 random integers generated at 1-second intervals.',
    expectedOutput: `[Generator] Produced: 14
  [SquareCalculator] 14^2 = 196
[Generator] Produced: 7
  [CubeCalculator]   7^3 = 343
... (continues for 10 numbers)
All 10 numbers processed. Main thread exiting.`,
    compileRun: 'cd java-lab-programs/exp08\njavac ThreeThreadDemo.java\njava ThreeThreadDemo',
    commonErrors: [
      { error: 'IllegalMonitorStateException', fix: 'wait() and notifyAll() must only be called inside a synchronized method or block.' }
    ],
    viva: [
      { q: 'Why notifyAll() instead of notify() here?', a: 'notify() wakes only one arbitrary thread; if it wakes the wrong parity worker, deadlock could occur.' },
      { q: 'Difference between sleep() and wait()?', a: 'sleep() keeps the lock; wait() releases the monitor lock.' }
    ],
    realWorld: 'Web server request pools, background email queues, and real-time telemetry pipelines.',
    erpConnection: 'Spring Boot Tomcat handles concurrent student/faculty HTTP requests using a managed worker thread pool.'
  },
  {
    number: 9,
    title: 'Swing GUI and Event Handling',
    category: 'Desktop GUI',
    executionMode: 'Standalone Desktop GUI (Windows)',
    fileName: 'SwingStudentFormDemo.java',
    shortDesc: 'Build a Windows desktop form using JFrame, JLabel, JTextField, JButton, and ActionListener.',
    concepts: ['JFrame', 'JLabel & JTextField', 'JButton', 'ActionListener', 'Event Dispatch Thread'],
    aim: 'To build a desktop Java Swing registration form demonstrating event handling with ActionListener.',
    explanation: 'Java Swing is a desktop GUI toolkit that runs natively on Windows/macOS/Linux. It cannot run inside a web browser or as a native Android screen. Components like JTextField and JButton are placed inside a JFrame, and an ActionListener responds when the user clicks a button.',
    terminology: [
      { term: 'JFrame', def: 'Top-level desktop window with title bar and close button.' },
      { term: 'ActionListener', def: 'Interface whose actionPerformed(ActionEvent) method runs on button click.' },
      { term: 'EDT', def: 'Event Dispatch Threadâ€”Swingâ€™s dedicated UI thread started via SwingUtilities.invokeLater().' }
    ],
    whyUseful: 'Demonstrates event-driven programming, desktop layouts, and form validation.',
    steps: [
      'Extend JFrame and create JTextField, JButton, and JLabel components.',
      'Arrange them using GridLayout and BorderLayout.',
      'Register this as ActionListener on Register and Clear buttons.',
      'Launch via SwingUtilities.invokeLater() on Windows.'
    ],
    flowchart: ['SwingUtilities.invokeLater()', 'Show JFrame window', 'User enters Name & USN', 'Clicks Register -> actionPerformed()', 'Update JLabel with result'],
    code: `import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

public class SwingStudentFormDemo extends JFrame implements ActionListener {
    private final JTextField nameField = new JTextField(18);
    private final JTextField usnField = new JTextField(18);
    private final JButton submitButton = new JButton("Register Student");
    private final JButton clearButton = new JButton("Clear");
    private final JLabel resultLabel = new JLabel("Enter student details and click Register.");

    public SwingStudentFormDemo() {
        setTitle("CampusCore - Swing Student Registration (Exp 9)");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(460, 240);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout(10, 10));

        JPanel formPanel = new JPanel(new GridLayout(3, 2, 8, 8));
        formPanel.setBorder(BorderFactory.createEmptyBorder(15, 15, 5, 15));
        formPanel.add(new JLabel("Student Name:"));
        formPanel.add(nameField);
        formPanel.add(new JLabel("USN:"));
        formPanel.add(usnField);
        formPanel.add(submitButton);
        formPanel.add(clearButton);

        submitButton.addActionListener(this);
        clearButton.addActionListener(this);
        resultLabel.setHorizontalAlignment(SwingConstants.CENTER);

        add(formPanel, BorderLayout.CENTER);
        add(resultLabel, BorderLayout.SOUTH);
    }

    @Override
    public void actionPerformed(ActionEvent e) {
        if (e.getSource() == submitButton) {
            String name = nameField.getText().trim();
            String usn = usnField.getText().trim().toUpperCase();
            if (name.isEmpty() || usn.isEmpty()) {
                resultLabel.setText("Error: Both Name and USN are required.");
                resultLabel.setForeground(Color.RED);
            } else {
                resultLabel.setText("Registered: " + name + " (" + usn + ")");
                resultLabel.setForeground(new Color(6, 78, 59));
            }
        } else if (e.getSource() == clearButton) {
            nameField.setText("");
            usnField.setText("");
            resultLabel.setText("Form cleared.");
        }
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new SwingStudentFormDemo().setVisible(true));
    }
}`,
    codeBlocks: [
      { title: 'Note on Desktop vs Browser/Android', detail: 'Swing renders native desktop windows via AWT/OS windowing and must be launched on your Windows laptop, not inside a mobile browser.' },
      { title: 'Event Handling', detail: 'e.getSource() identifies which button triggered actionPerformed().' }
    ],
    sampleInput: 'Name: Aarav Sharma, USN: 1BG25CS001, Click "Register Student".',
    expectedOutput: 'Desktop window updates status label to: Registered: Aarav Sharma (1BG25CS001)',
    compileRun: 'cd java-lab-programs/exp09\njavac SwingStudentFormDemo.java\njava SwingStudentFormDemo',
    commonErrors: [
      { error: 'HeadlessException', fix: 'Run from a normal Windows desktop terminal, not a headless SSH session.' }
    ],
    viva: [
      { q: 'Why use SwingUtilities.invokeLater()?', a: 'Swing components are not thread-safe and should be created/updated on the Event Dispatch Thread.' }
    ],
    realWorld: 'Desktop IDEs (like IntelliJ IDEA / NetBeans), POS terminals, and lab instrumentation tools.',
    erpConnection: 'CampusCore uses React for web/Android UI, while Exp 9 demonstrates the classic Java desktop form counterpart.'
  },
  {
    number: 10,
    title: 'TCP Client-Server and Chat Application',
    category: 'Networking',
    executionMode: 'Standalone Localhost Server + Client',
    fileName: 'TcpChatServer.java',
    shortDesc: 'Build a two-way localhost TCP chat using ServerSocket, Socket, BufferedReader, and PrintWriter.',
    concepts: ['ServerSocket', 'Socket', 'Streams', 'BufferedReader & PrintWriter', 'Localhost TCP'],
    aim: 'To implement a local two-way TCP client-server chat application using Java Sockets without internet.',
    explanation: 'TCP provides a reliable, ordered connection between two programs. The Server opens a ServerSocket on 127.0.0.1:5050 and waits with accept(). The Client connects via new Socket("127.0.0.1", 5050). Both exchange text lines using BufferedReader and PrintWriter until either types "bye".',
    terminology: [
      { term: 'ServerSocket', def: 'Listens on a TCP port and accepts incoming client connections.' },
      { term: 'Socket', def: 'Represents one endpoint of a two-way TCP connection.' },
      { term: '127.0.0.1', def: 'Loopback (localhost) addressâ€”keeps traffic strictly on your own machine.' }
    ],
    whyUseful: 'Underlies all web servers, databases, and messaging protocols.',
    steps: [
      'Terminal 1: Compile and start TcpChatServer on 127.0.0.1:5050.',
      'Terminal 2: Compile and start TcpChatClient connecting to 127.0.0.1:5050.',
      'Exchange messages back and forth.',
      'Type "bye" to close sockets cleanly.'
    ],
    flowchart: ['Server: new ServerSocket(5050).accept()', 'Client: new Socket(127.0.0.1, 5050)', 'Exchange lines via PrintWriter / BufferedReader', 'Type "bye" -> Close Sockets'],
    code: `// Part A: TcpChatServer.java (run in Terminal 1)
import java.io.*;
import java.net.*;

public class TcpChatServer {
    public static void main(String[] args) throws IOException {
        int port = 5050;
        try (ServerSocket serverSocket = new ServerSocket(port, 50, InetAddress.getByName("127.0.0.1"))) {
            System.out.println("CampusCore TCP Chat Server listening on 127.0.0.1:" + port);
            try (Socket clientSocket = serverSocket.accept();
                 BufferedReader in = new BufferedReader(new InputStreamReader(clientSocket.getInputStream()));
                 PrintWriter out = new PrintWriter(clientSocket.getOutputStream(), true);
                 BufferedReader console = new BufferedReader(new InputStreamReader(System.in))) {
                out.println("Connected to CampusCore TCP Chat Server. Type 'bye' to exit.");
                String clientMsg;
                while ((clientMsg = in.readLine()) != null) {
                    System.out.println("Client: " + clientMsg);
                    if ("bye".equalsIgnoreCase(clientMsg.trim())) { out.println("Goodbye!"); break; }
                    System.out.print("Server > ");
                    String reply = console.readLine();
                    out.println(reply != null ? reply : "bye");
                    if ("bye".equalsIgnoreCase(reply)) break;
                }
            }
        }
    }
}`,
    codeBlocks: [
      { title: 'Loopback Binding (127.0.0.1)', detail: 'Binding to 127.0.0.1 ensures the demo runs offline and is not exposed to external networks.' },
      { title: 'Auto-flushing PrintWriter', detail: 'Passing true to PrintWriter flushes each println() immediately across the socket.' }
    ],
    sampleInput: 'Client types: "Hello Server", Server types: "Welcome to CampusCore", Client types: "bye".',
    expectedOutput: `Terminal 1 (Server):
CampusCore TCP Chat Server listening on 127.0.0.1:5050
Client: Hello Server
Server > Welcome to CampusCore
Client: bye`,
    compileRun: 'Terminal 1:\ncd java-lab-programs/exp10\njavac TcpChatServer.java TcpChatClient.java\njava TcpChatServer\n\nTerminal 2:\ncd java-lab-programs/exp10\njava TcpChatClient',
    commonErrors: [
      { error: 'Connection refused: connect', fix: 'Start TcpChatServer first before launching TcpChatClient.' },
      { error: 'Address already in use', fix: 'Close any previous TcpChatServer instance using port 5050.' }
    ],
    viva: [
      { q: 'TCP vs UDP?', a: 'TCP is connection-oriented and guarantees ordered delivery; UDP is connectionless and faster without delivery guarantees.' }
    ],
    realWorld: 'Chat servers, SSH, HTTP/1.1, and database wire protocols.',
    erpConnection: 'CampusCoreâ€™s Spring Boot backend itself listens on TCP port 8080 for HTTP requests from React.'
  },
  {
    number: 11,
    title: 'JDBC CRUD Operations on Student Database',
    category: 'Database',
    executionMode: 'Standalone Console + Local JDBC Driver',
    fileName: 'JdbcCrudDemo.java',
    shortDesc: 'Perform Create, Read, Update, and Delete using DriverManager, Connection, PreparedStatement, ResultSet, and try-with-resources.',
    concepts: ['JDBC', 'DriverManager', 'PreparedStatement', 'ResultSet', 'SQLException', 'try-with-resources'],
    aim: 'To perform standalone JDBC CRUD operations on a people(id, name, age) table using PreparedStatement and try-with-resources.',
    explanation: 'JDBC (Java Database Connectivity) is Javaâ€™s low-level SQL API. Unlike Spring Data JPA (which generates SQL for you), JDBC lets you write SQL directly, bind parameters safely with PreparedStatement (preventing SQL injection), and iterate rows with ResultSet. The manual demonstrates SQLite; CampusCoreâ€™s standalone demo uses the already-cached local H2 JDBC driver in MySQL mode (and works identically with sqlite-jdbc.jar if you swap the JDBC URL).',
    terminology: [
      { term: 'PreparedStatement', def: 'Pre-compiled SQL statement with ? placeholders that prevents SQL injection.' },
      { term: 'ResultSet', def: 'Cursor over rows returned by a SELECT query.' },
      { term: 'try-with-resources', def: 'Automatically closes Connection, PreparedStatement, and ResultSet even on error.' }
    ],
    whyUseful: 'Understanding JDBC explains how Spring Data JPA and Hibernate work under the hood.',
    steps: [
      'Open Connection via DriverManager.getConnection(...).',
      'Create table people(id, name, age).',
      'Insert two rows using PreparedStatement.',
      'Query with ResultSet, update age, delete a row, and verify.'
    ],
    flowchart: ['DriverManager.getConnection()', 'CREATE TABLE people', 'INSERT via PreparedStatement', 'SELECT via ResultSet', 'UPDATE & DELETE', 'Auto-close resources'],
    code: `import java.sql.*;

public class JdbcCrudDemo {
    private static final String DB_URL = "jdbc:h2:./lab11_people_db;MODE=MySQL";
    private static final String USER = "sa";
    private static final String PASS = "";

    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection(DB_URL, USER, PASS)) {
            createTable(conn);
            insertPerson(conn, "Aarav Sharma", 19);
            insertPerson(conn, "Diya Nair", 20);
            readPeople(conn, "After INSERT");
            updateAge(conn, "Aarav Sharma", 20);
            readPeople(conn, "After UPDATE");
            deletePerson(conn, "Diya Nair");
            readPeople(conn, "After DELETE");
        } catch (SQLException e) {
            System.err.println("JDBC Error: " + e.getMessage());
        }
    }
    // See full file JdbcCrudDemo.java for helper methods
}`,
    codeBlocks: [
      { title: 'H2 vs SQLite Note', detail: 'The manual uses jdbc:sqlite:people.db with sqlite-jdbc.jar. To stay 100% offline with zero extra downloads, JdbcCrudDemo uses the cached H2 JAR; both use identical standard JDBC PreparedStatement code.' },
      { title: 'SQL Injection Safety', detail: 'Using ps.setString(1, name) safely escapes parameters instead of string concatenation.' }
    ],
    sampleInput: 'Inserts Aarav Sharma (19) and Diya Nair (20), updates Aarav to 20, deletes Diya.',
    expectedOutput: `=== After INSERT ===
ID=1 | Name=Aarav Sharma | Age=19
ID=2 | Name=Diya Nair | Age=20
=== After UPDATE ===
ID=1 | Name=Aarav Sharma | Age=20
ID=2 | Name=Diya Nair | Age=20
=== After DELETE ===
ID=1 | Name=Aarav Sharma | Age=20`,
    compileRun: 'cd java-lab-programs/exp11\njavac JdbcCrudDemo.java\njava -cp ".;%USERPROFILE%\\.m2\\repository\\com\\h2database\\h2\\2.3.232\\h2-2.3.232.jar" JdbcCrudDemo',
    commonErrors: [
      { error: 'No suitable driver found for jdbc:...', fix: 'Include the H2 (or sqlite-jdbc) JAR in the -cp classpath when running java.' }
    ],
    viva: [
      { q: 'Statement vs PreparedStatement?', a: 'PreparedStatement is precompiled, faster for repeated queries, and prevents SQL injection.' },
      { q: 'executeQuery() vs executeUpdate()?', a: 'executeQuery() returns a ResultSet (SELECT); executeUpdate() returns affected row count (INSERT/UPDATE/DELETE).' }
    ],
    realWorld: 'Legacy enterprise integrations, batch ETL jobs, and custom reporting engines.',
    erpConnection: 'CampusCoreâ€™s Spring Boot backend configures spring-boot-starter-jdbc + HikariCP over H2, while JPA repositories abstract CRUD.'
  },
  {
    number: 12,
    title: 'Servlet-based Student Information Web Application',
    category: 'Web Servlets',
    executionMode: 'Jakarta Servlet (Tomcat 10+)',
    fileName: 'StudentServlet.java',
    shortDesc: 'Process an HTML POST form using Jakarta HttpServlet, doPost(), getParameter(), and HTML response generation.',
    concepts: ['Jakarta Servlet 6.0', 'HttpServlet', 'doPost()', 'getParameter()', '@WebServlet', 'Tomcat 10+'],
    aim: 'To build a Jakarta Servlet web application that reads student details from an HTML POST form and returns a formatted HTML response.',
    explanation: 'A Servlet is a Java class running inside a Servlet Container (like Apache Tomcat 10+) that handles HTTP requests directly. Unlike Spring MVC @RestController (which returns JSON and manages routing automatically), a classic HttpServlet overrides doPost(HttpServletRequest, HttpServletResponse), reads form fields via request.getParameter(), and writes HTML directly to response.getWriter().',
    terminology: [
      { term: 'HttpServlet', def: 'Base class for handling HTTP GET/POST requests in Jakarta EE.' },
      { term: 'doPost()', def: 'Method invoked by Tomcat when an HTML form submits with method="post".' },
      { term: 'getParameter()', def: 'Reads form field values by their HTML input name attribute.' }
    ],
    whyUseful: 'Spring Bootâ€™s DispatcherServlet itself is built on top of Jakarta HttpServlet!',
    steps: [
      'Create student_form.html with inputs: name, usn, department, semester.',
      'Annotate StudentServlet with @WebServlet("/student-info").',
      'Override doPost() and read fields using request.getParameter().',
      'Escape HTML and write response using PrintWriter.'
    ],
    flowchart: ['Browser loads student_form.html', 'User submits POST /student-info', 'Tomcat invokes StudentServlet.doPost()', 'request.getParameter() reads fields', 'PrintWriter sends HTML response'],
    code: `import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;

@WebServlet("/student-info")
public class StudentServlet extends HttpServlet {
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("text/html;charset=UTF-8");
        String name = request.getParameter("name");
        String usn = request.getParameter("usn");
        String department = request.getParameter("department");
        String semester = request.getParameter("semester");

        try (PrintWriter out = response.getWriter()) {
            out.println("<!DOCTYPE html><html><body>");
            out.println("<h2>CampusCore Servlet - Student Record Received</h2>");
            out.println("<p><b>Name:</b> " + escapeHtml(name) + "</p>");
            out.println("<p><b>USN:</b> " + escapeHtml(usn) + "</p>");
            out.println("<p><b>Department:</b> " + escapeHtml(department) + "</p>");
            out.println("<p><b>Semester:</b> " + escapeHtml(semester) + "</p>");
            out.println("</body></html>");
        }
    }

    private String escapeHtml(String s) {
        return s == null ? "" : s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}`,
    codeBlocks: [
      { title: 'Jakarta vs Javax Namespace', detail: 'Tomcat 10+ uses jakarta.servlet.* (not the legacy javax.servlet.*).' },
      { title: 'Servlet vs Spring MVC REST', detail: 'Classic Servlets manually parse parameters and write HTML strings; Spring MVC automates JSON serialization, validation, and JWT security via DispatcherServlet.' }
    ],
    sampleInput: 'POST form: name=Aarav Sharma, usn=1BG25CS001, department=CSE, semester=3.',
    expectedOutput: 'HTML Page: "CampusCore Servlet - Student Record Received" showing Name, USN, Department, and Semester.',
    compileRun: 'cd java-lab-programs/exp12\njavac -cp "%USERPROFILE%\\.m2\\repository\\org\\apache\\tomcat\\embed\\tomcat-embed-core\\10.1.34\\tomcat-embed-core-10.1.34.jar" StudentServlet.java\n# Deploy StudentServlet.class + student_form.html into a Tomcat 10+ webapps/CampusCore-lab folder',
    commonErrors: [
      { error: 'package javax.servlet does not exist', fix: 'Use jakarta.servlet.* for Tomcat 10+ and Java 27.' }
    ],
    viva: [
      { q: 'doGet() vs doPost()?', a: 'doGet() appends parameters to the URL (for reads); doPost() sends form data in the HTTP body (for submissions).' },
      { q: 'What are the 3 Servlet lifecycle methods?', a: 'init(), service() (dispatches to doGet/doPost), and destroy().' }
    ],
    realWorld: 'Java EE / Jakarta EE enterprise web portals and the foundation underneath Spring Boot.',
    erpConnection: 'CampusCoreâ€™s Spring Boot backend runs on embedded Tomcat 10.1 using Jakarta Servlet 6.0 under the hood.'
  }
];


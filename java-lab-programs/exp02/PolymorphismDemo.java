/**
 * Experiment 2: Method Overloading (Compile-time) and Method Overriding (Runtime Polymorphism)
 */
class Person {
    protected String name;
    protected String id;

    public Person(String name, String id) {
        this.name = name;
        this.id = id;
    }

    // Method to be overridden by subclasses
    public String getRoleSummary() {
        return "Person: " + name + " (" + id + ")";
    }

    // Method overloading: same name, different parameter lists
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
        // Runtime polymorphism: parent reference holding subclass objects
        Person p1 = new StudentMember("Aarav Sharma", "1BG25CS001", 3);
        Person p2 = new FacultyMember("Prof. Ananya Deshmukh", "FAC-CSE-01", "CSE");

        System.out.println(p1.getRoleSummary());
        System.out.println(p2.getRoleSummary());

        // Compile-time polymorphism: overloaded methods
        p1.sendAlert("Java Lab 2 due tomorrow.");
        p2.sendAlert("Submit IA-1 marks", 1);
    }
}

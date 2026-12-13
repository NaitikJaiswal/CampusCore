import java.util.*;

/**
 * Experiment 5: Generics and Java Collections Framework
 */
class DataBox<T> {
    private final List<T> items = new ArrayList<>();

    public void add(T item) {
        items.add(item);
    }

    public List<T> getAll() {
        return Collections.unmodifiableList(items);
    }
}

public class GenericsCollectionsDemo {
    public static void main(String[] args) {
        // Generic type-safe container + ArrayList
        DataBox<String> usnBox = new DataBox<>();
        usnBox.add("1BG25CS003");
        usnBox.add("1BG25CS001");
        usnBox.add("1BG25CS002");

        List<String> sortedUsns = new ArrayList<>(usnBox.getAll());
        Collections.sort(sortedUsns);
        System.out.println("Sorted USNs (ArrayList): " + sortedUsns);

        // LinkedList for queue-like operations
        LinkedList<String> labQueue = new LinkedList<>(sortedUsns);
        labQueue.addFirst("1BG25CS000");
        System.out.println("Lab Queue (LinkedList): " + labQueue);

        // HashSet for unique department codes
        Set<String> departments = new HashSet<>(Arrays.asList("CSE", "ISE", "CSE", "ECE"));
        System.out.println("Unique Departments (HashSet): " + departments);

        // HashMap for USN -> Name lookup
        Map<String, String> directory = new HashMap<>();
        directory.put("1BG25CS001", "Aarav Sharma");
        directory.put("1BG25CS002", "Diya Nair");
        System.out.println("HashMap Lookup 1BG25CS001: " + directory.get("1BG25CS001"));
    }
}

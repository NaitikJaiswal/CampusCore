export const JAVA_LAB_QUIZZES = {
  1: [
    {
      q: 'Where must this(...) be placed inside a Java constructor?',
      options: ['Anywhere in the constructor body', 'As the very first statement', 'Only after super()', 'At the end of the constructor'],
      answer: 1,
    },
    {
      q: 'What return type does a constructor declare?',
      options: ['void', 'The class type', 'Object', 'No return type at all'],
      answer: 3,
    },
    {
      q: 'What happens if you define Cube(double side) without writing Cube()?',
      options: ['Java still generates Cube()', 'new Cube() fails to compile', 'new Cube() initializes side to 1', 'Runtime NullPointerException'],
      answer: 1,
    },
  ],
  2: [
    {
      q: 'When is Method Overloading resolved in Java?',
      options: ['At compile time', 'At runtime by JVM', 'During garbage collection', 'At class unloading'],
      answer: 0,
    },
    {
      q: 'Which annotation asks the compiler to verify a subclass overrides a parent method?',
      options: ['@Overload', '@Override', '@Super', '@Inherited'],
      answer: 1,
    },
    {
      q: 'Which determines which overridden method runs when Person p = new StudentMember(...)?',
      options: ['The reference type (Person)', 'The actual object type (StudentMember)', 'The package name', 'The parameter count'],
      answer: 1,
    },
  ],
  3: [
    {
      q: 'What modifier are interface methods implicitly (unless default/static/private)?',
      options: ['protected', 'package-private', 'public abstract', 'final'],
      answer: 2,
    },
    {
      q: 'How many interfaces can a single Java class implement?',
      options: ['Only 1', 'At most 2', 'Multiple (any number)', 'None if it extends a class'],
      answer: 2,
    },
    {
      q: 'What keyword declares that a file belongs to a specific namespace folder?',
      options: ['import', 'package', 'module', 'namespace'],
      answer: 1,
    },
  ],
  4: [
    {
      q: 'Which block ALWAYS executes whether an exception is thrown or not (barring JVM exit)?',
      options: ['catch', 'throw', 'finally', 'throws'],
      answer: 2,
    },
    {
      q: 'What class do checked custom exceptions extend?',
      options: ['RuntimeException', 'Exception', 'Error', 'Throwable only'],
      answer: 1,
    },
    {
      q: 'Difference between throw and throws?',
      options: ['They are identical', 'throw declares; throws raises', 'throw raises an instance; throws declares in method signature', 'throws is only for unchecked exceptions'],
      answer: 2,
    },
  ],
  5: [
    {
      q: 'Which collection guarantees NO duplicate elements?',
      options: ['ArrayList', 'LinkedList', 'HashSet', 'Vector'],
      answer: 2,
    },
    {
      q: 'Why does Java Generics (<T>) improve safety?',
      options: ['Moves type checking to compile time', 'Eliminates RAM usage', 'Makes HashMap ordered', 'Removes need for constructors'],
      answer: 0,
    },
    {
      q: 'Which Collection stores key-value pairs with O(1) average lookup?',
      options: ['TreeSet', 'HashMap', 'ArrayDeque', 'LinkedList'],
      answer: 1,
    },
  ],
  6: [
    {
      q: 'What defines a Functional Interface in Java?',
      options: ['Any interface with @Deprecated', 'An interface with exactly one abstract method', 'An interface with zero methods', 'A final class'],
      answer: 1,
    },
    {
      q: 'Which functional interface takes T and returns boolean?',
      options: ['Function<T, R>', 'Consumer<T>', 'Supplier<T>', 'Predicate<T>'],
      answer: 3,
    },
    {
      q: 'Which functional interface produces a value without taking any input?',
      options: ['Supplier<T>', 'Consumer<T>', 'Predicate<T>', 'BiFunction<T,U,R>'],
      answer: 0,
    },
  ],
  7: [
    {
      q: 'Are Java Stream intermediate operations (filter, map) eager or lazy?',
      options: ['Eager', 'Lazy (execute only on terminal op)', 'Multithreaded by default', 'Mutating the source list'],
      answer: 1,
    },
    {
      q: 'Which is a terminal operation on a Stream?',
      options: ['filter()', 'map()', 'sorted()', 'collect()'],
      answer: 3,
    },
    {
      q: 'Does a Stream modify the underlying List?',
      options: ['Yes, always', 'No, streams are non-mutating', 'Only parallel streams mutate', 'Only with mapToInt'],
      answer: 1,
    },
  ],
  8: [
    {
      q: 'Which method starts a new OS/JVM thread instead of running on the caller thread?',
      options: ['t.run()', 't.start()', 't.execute()', 't.join()'],
      answer: 1,
    },
    {
      q: 'Where can wait() and notifyAll() legally be called?',
      options: ['Anywhere in main()', 'Inside a synchronized block/method on that monitor', 'Only inside static blocks', 'Only in Swing EDT'],
      answer: 1,
    },
    {
      q: 'Why should wait() be placed inside a while loop instead of an if statement?',
      options: ['Syntax requirement', 'Guards against spurious wakeups', 'Faster execution', 'Prevents InterruptedException'],
      answer: 1,
    },
  ],
  9: [
    {
      q: 'Which Swing component represents a top-level desktop window?',
      options: ['JPanel', 'JButton', 'JFrame', 'JLabel'],
      answer: 2,
    },
    {
      q: 'On which thread should Swing GUI updates be scheduled?',
      options: ['main thread', 'Event Dispatch Thread (SwingUtilities.invokeLater)', 'GC thread', 'Timer thread'],
      answer: 1,
    },
    {
      q: 'Which listener handles JButton click events?',
      options: ['KeyListener', 'ActionListener', 'WindowAdapter', 'MouseMotionListener'],
      answer: 1,
    },
  ],
  10: [
    {
      q: 'Which class listens for incoming TCP client connections on a port?',
      options: ['Socket', 'DatagramSocket', 'ServerSocket', 'URLConnection'],
      answer: 2,
    },
    {
      q: 'What does serverSocket.accept() do?',
      options: ['Closes the server', 'Blocks until a client connects and returns a Socket', 'Sends UDP broadcast', 'Starts HTTP server'],
      answer: 1,
    },
    {
      q: 'What is the loopback IP address for localhost?',
      options: ['192.168.1.1', '10.0.0.1', '127.0.0.1', '255.255.255.0'],
      answer: 2,
    },
  ],
  11: [
    {
      q: 'Why prefer PreparedStatement over Statement in JDBC?',
      options: ['Prevents SQL injection and precompiles queries', 'Skips database transactions', 'Works without a JDBC driver', 'Stores passwords in plaintext'],
      answer: 0,
    },
    {
      q: 'Which method executes an INSERT, UPDATE, or DELETE in PreparedStatement?',
      options: ['executeQuery()', 'executeUpdate()', 'next()', 'commit()'],
      answer: 1,
    },
    {
      q: 'What is the initial cursor position of a freshly returned ResultSet?',
      options: ['First row', 'Last row', 'Before the first row (call next())', 'Null'],
      answer: 2,
    },
  ],
  12: [
    {
      q: 'Which HttpServlet method handles HTTP form submissions with method="POST"?',
      options: ['doGet()', 'doPost()', 'init()', 'destroy()'],
      answer: 1,
    },
    {
      q: 'Which annotation maps a Jakarta Servlet to a URL pattern without web.xml?',
      options: ['@RestController', '@WebServlet("/student")', '@RequestMapping', '@ServletPath'],
      answer: 1,
    },
    {
      q: 'How are form input values read inside doPost(HttpServletRequest req, ...)?',
      options: ['req.getParameter("name")', 'req.readHeader("name")', 'req.getAttribute("name")', 'System.console()'],
      answer: 0,
    },
  ],
};

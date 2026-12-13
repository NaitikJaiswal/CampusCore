import java.sql.*;

/**
 * Experiment 11: Standalone JDBC CRUD Operations (using PreparedStatement, ResultSet, try-with-resources)
 * Works offline with CampusOne's cached H2 JDBC driver (or SQLite JDBC if sqlite-jdbc.jar is on classpath).
 * Demonstrates the manual's 'people(id, name, age)' table independently of Spring Data JPA.
 */
public class JdbcCrudDemo {
    // Uses embedded local H2 file DB (or swap URL to jdbc:sqlite:lab11.db when sqlite-jdbc is on classpath)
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

    static void createTable(Connection conn) throws SQLException {
        String sql = "CREATE TABLE IF NOT EXISTS people (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), age INT)";
        try (Statement st = conn.createStatement()) {
            st.execute(sql);
        }
    }

    static void insertPerson(Connection conn, String name, int age) throws SQLException {
        String sql = "INSERT INTO people(name, age) VALUES (?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, name);
            ps.setInt(2, age);
            ps.executeUpdate();
        }
    }

    static void readPeople(Connection conn, String stage) throws SQLException {
        System.out.println("=== " + stage + " ===");
        String sql = "SELECT id, name, age FROM people";
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                System.out.printf("ID=%d | Name=%s | Age=%d%n",
                        rs.getInt("id"), rs.getString("name"), rs.getInt("age"));
            }
        }
    }

    static void updateAge(Connection conn, String name, int newAge) throws SQLException {
        String sql = "UPDATE people SET age = ? WHERE name = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, newAge);
            ps.setString(2, name);
            ps.executeUpdate();
        }
    }

    static void deletePerson(Connection conn, String name) throws SQLException {
        String sql = "DELETE FROM people WHERE name = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, name);
            ps.executeUpdate();
        }
    }
}

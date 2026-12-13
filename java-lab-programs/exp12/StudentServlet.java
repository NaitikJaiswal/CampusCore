import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;

/**
 * Experiment 12: Jakarta Servlet-Based Student Information Web Application
 * Compatible with Apache Tomcat 10+ (Jakarta EE 10 / Servlet 6.0)
 */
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
            out.println("<!DOCTYPE html><html><head><title>Student Info</title></head><body>");
            out.println("<h2>CampusOne Servlet - Student Record Received</h2>");
            out.println("<p><b>Name:</b> " + escapeHtml(name) + "</p>");
            out.println("<p><b>USN:</b> " + escapeHtml(usn) + "</p>");
            out.println("<p><b>Department:</b> " + escapeHtml(department) + "</p>");
            out.println("<p><b>Semester:</b> " + escapeHtml(semester) + "</p>");
            out.println("<a href='student_form.html'>Back to Form</a>");
            out.println("</body></html>");
        }
    }

    private String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}

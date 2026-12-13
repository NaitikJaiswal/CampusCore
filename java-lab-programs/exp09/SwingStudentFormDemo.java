import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

/**
 * Experiment 9: Desktop Java Swing GUI and Event Handling
 * Run locally on Windows desktop: javac SwingStudentFormDemo.java && java SwingStudentFormDemo
 */
public class SwingStudentFormDemo extends JFrame implements ActionListener {

    private final JTextField nameField = new JTextField(18);
    private final JTextField usnField = new JTextField(18);
    private final JButton submitButton = new JButton("Register Student");
    private final JButton clearButton = new JButton("Clear");
    private final JLabel resultLabel = new JLabel("Enter student details and click Register.");

    public SwingStudentFormDemo() {
        setTitle("CampusOne - Swing Student Registration (Exp 9)");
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
        resultLabel.setBorder(BorderFactory.createEmptyBorder(8, 12, 12, 12));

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
            resultLabel.setForeground(Color.DARK_GRAY);
        }
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new SwingStudentFormDemo().setVisible(true));
    }
}

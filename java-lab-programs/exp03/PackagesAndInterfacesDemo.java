import campusone.lab.Notifier;

/**
 * Experiment 3: Packages, Interfaces, Multiple Interface Implementation & Dynamic Dispatch
 */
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
        // Dynamic method dispatch via Notifier interface reference
        Notifier[] channels = { new EmailNotifier(), new SmsNotifier() };

        for (Notifier channel : channels) {
            channel.send("aarav.sharma@campusone.edu", "Attendance updated for 1BAIL306.");
        }
    }
}

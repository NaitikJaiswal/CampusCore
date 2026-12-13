import java.io.*;
import java.net.*;

/**
 * Experiment 10 (Part B): Localhost TCP Chat Client
 * Launch after server: javac TcpChatClient.java && java TcpChatClient
 */
public class TcpChatClient {
    public static void main(String[] args) throws IOException {
        String host = "127.0.0.1";
        int port = 5050;
        try (Socket socket = new Socket(host, port);
             BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
             PrintWriter out = new PrintWriter(socket.getOutputStream(), true);
             BufferedReader console = new BufferedReader(new InputStreamReader(System.in))) {

            System.out.println("Server says: " + in.readLine());
            while (true) {
                System.out.print("Client > ");
                String msg = console.readLine();
                if (msg == null) break;
                out.println(msg);
                String response = in.readLine();
                System.out.println("Server: " + response);
                if ("bye".equalsIgnoreCase(msg.trim()) || "bye".equalsIgnoreCase(response)) {
                    break;
                }
            }
        }
        System.out.println("Disconnected from server.");
    }
}

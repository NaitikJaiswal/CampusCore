import java.io.*;
import java.net.*;

/**
 * Experiment 10 (Part A): Localhost TCP Chat Server
 * Launch first: javac TcpChatServer.java && java TcpChatServer
 */
public class TcpChatServer {
    public static void main(String[] args) throws IOException {
        int port = 5050;
        try (ServerSocket serverSocket = new ServerSocket(port, 50, InetAddress.getByName("127.0.0.1"))) {
            System.out.println("CampusOne TCP Chat Server listening on 127.0.0.1:" + port);
            try (Socket clientSocket = serverSocket.accept();
                 BufferedReader in = new BufferedReader(new InputStreamReader(clientSocket.getInputStream()));
                 PrintWriter out = new PrintWriter(clientSocket.getOutputStream(), true);
                 BufferedReader console = new BufferedReader(new InputStreamReader(System.in))) {

                System.out.println("Client connected: " + clientSocket.getRemoteSocketAddress());
                out.println("Connected to CampusOne TCP Chat Server. Type 'bye' to exit.");

                String clientMsg;
                while ((clientMsg = in.readLine()) != null) {
                    System.out.println("Client: " + clientMsg);
                    if ("bye".equalsIgnoreCase(clientMsg.trim())) {
                        out.println("Goodbye!");
                        break;
                    }
                    System.out.print("Server > ");
                    String reply = console.readLine();
                    out.println(reply != null ? reply : "bye");
                    if ("bye".equalsIgnoreCase(reply)) break;
                }
            }
        }
        System.out.println("Server closed.");
    }
}

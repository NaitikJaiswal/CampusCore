import java.util.Random;

/**
 * Experiment 8: Multithreaded Application with Three Threads
 * Thread 1: Generates random integer every second (stops after 10 numbers)
 * Thread 2: Computes square if number is even
 * Thread 3: Computes cube if number is odd
 */
class SharedNumber {
    private int number;
    private boolean available = false;
    private boolean finished = false;

    public synchronized void produce(int value) throws InterruptedException {
        while (available) {
            wait();
        }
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
        if (finished && !available) {
            return null;
        }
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
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                shared.finish();
            }
        }, "NumberGenerator");

        Thread squareWorker = new Thread(() -> {
            try {
                while (true) {
                    Integer val = shared.consumeIfMatches(true);
                    if (val == null) break;
                    System.out.println("  [SquareCalculator] " + val + "^2 = " + (val * val));
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "SquareCalculator");

        Thread cubeWorker = new Thread(() -> {
            try {
                while (true) {
                    Integer val = shared.consumeIfMatches(false);
                    if (val == null) break;
                    System.out.println("  [CubeCalculator]   " + val + "^3 = " + (val * val * val));
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "CubeCalculator");

        // Optional daemon monitor thread
        Thread monitor = new Thread(() -> {
            while (true) {
                try {
                    Thread.sleep(3000);
                    System.out.println("[Daemon Monitor] Threads active...");
                } catch (InterruptedException e) {
                    break;
                }
            }
        }, "DaemonMonitor");
        monitor.setDaemon(true);
        monitor.start();

        generator.start();
        squareWorker.start();
        cubeWorker.start();

        generator.join();
        squareWorker.join();
        cubeWorker.join();
        System.out.println("All 10 numbers processed. Main thread exiting.");
    }
}

/**
 * Experiment 1: Classes, Objects, Constructors, Constructor Overloading & this() Chaining
 * Course: 1BAIL306 - OOPs with Java Programming (2025 Scheme)
 */
class Cube {
    private double length;
    private double breadth;
    private double height;

    // Default constructor chains to 1-parameter constructor
    public Cube() {
        this(1.0);
        System.out.println("Default constructor called -> unit cube created.");
    }

    // Single-parameter constructor chains to 3-parameter constructor
    public Cube(double side) {
        this(side, side, side);
        System.out.println("Single-parameter constructor called -> side = " + side);
    }

    // Parameterized 3-argument constructor
    public Cube(double length, double breadth, double height) {
        this.length = length;
        this.breadth = breadth;
        this.height = height;
    }

    public double volume() {
        return length * breadth * height;
    }

    public void displayInfo(String label) {
        System.out.printf("%s [%.1f x %.1f x %.1f] -> Volume = %.2f%n",
                label, length, breadth, height, volume());
    }
}

public class CubeDemo {
    public static void main(String[] args) {
        Cube unitCube = new Cube();
        unitCube.displayInfo("Unit Cube");

        Cube squareCube = new Cube(4.0);
        squareCube.displayInfo("Cube(4)");

        Cube customBox = new Cube(3.0, 4.0, 5.0);
        customBox.displayInfo("Cuboid(3,4,5)");
    }
}

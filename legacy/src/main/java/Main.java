import java.io.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

public class Main {
    private static Scanner scanner = new Scanner(System.in);
    private static Map<String, Pet> pets = new HashMap<>();
    private static final String DATA_FILE = "petcare_data.ser";
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public static void main(String[] args) {
        pets = loadData();
        boolean running = true;

        while (running) {
            System.out.println("\n=== PetCare Scheduler ===");
            System.out.println("1. Register pet");
            System.out.println("2. Schedule appointment");
            System.out.println("3. Display records");
            System.out.println("4. Generate reports");
            System.out.println("5. Save and exit");
            System.out.print("Choose an option: ");

            String choice = scanner.nextLine().trim();

            switch (choice) {
                case "1":
                    registerPet();
                    break;
                case "2":
                    scheduleAppointment();
                    break;
                case "3":
                    displayRecords();
                    break;
                case "4":
                    generateReports();
                    break;
                case "5":
                    saveData();
                    running = false;
                    break;
                default:
                    System.out.println("Invalid choice. Please enter a number from 1 to 5.");
            }
        }
        scanner.close();
    }

    private static void saveData() {
        try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(DATA_FILE))) {
            oos.writeObject(pets);
            System.out.println("Data saved successfully.");
        } catch (IOException e) {
            System.out.println("Error saving data: " + e.getMessage());
        }
    }

    private static Map<String, Pet> loadData() {
        File file = new File(DATA_FILE);
        if (!file.exists()) {
            return new HashMap<>();
        }
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(file))) {
            return (Map<String, Pet>) ois.readObject();
        } catch (IOException | ClassNotFoundException e) {
            System.out.println("Error loading data: " + e.getMessage());
            return new HashMap<>();
        }
    }
    private static void registerPet() {
        System.out.print("Enter Pet ID: ");
        String id = scanner.nextLine().trim();
        if (id.isEmpty()) {
            System.out.println("Pet ID cannot be empty.");
            return;
        }
        if (pets.containsKey(id)) {
            System.out.println("Pet ID is already registered");
            return;
        }
        System.out.print("Enter Pet Name: ");
        String name = scanner.nextLine().trim();
        System.out.print("Enter Pet Type: ");
        String type = scanner.nextLine().trim();
        System.out.print("Enter Pet age: ");
        int age;
        try{
            age = Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("Invalid Pet age: " + e.getMessage());
            return;
        }
        if (age < 0) {
            System.out.println("Pet age cannot be negative.");
            return;
        }
        System.out.print("Enter Pet owner name: ");
        String ownerName = scanner.nextLine().trim();
        System.out.print("Enter Pet contact details: ");
        String contactDetails = scanner.nextLine().trim();
        LocalDate registrationDate = LocalDate.now();
        Pet pet = new Pet(id, name, type, age, ownerName, contactDetails, registrationDate);
        pets.put(id, pet);
        System.out.println("Pet registered successfully: " + name);
    }
    private static void scheduleAppointment() {
        System.out.print("Enter pet ID: ");
        String id = scanner.nextLine().trim();
        if(!pets.containsKey(id)){
            System.out.println("Pet ID " + id + " does not exist.");
            return;
        }
        System.out.print("Enter appointment type, such as vet visit, vaccination, grooming: ");
        String appointmentType = scanner.nextLine().trim();
        System.out.print("Enter appointment date and time (yyyy-MM-dd HH:mm): ");
        LocalDateTime appointmentDate;
        try{
           appointmentDate = LocalDateTime.parse(scanner.nextLine().trim(), FORMATTER);
        } catch(DateTimeParseException e){
            System.out.println("Invalid date format.");
            return;
        }
        System.out.print("Enter notes (optional, press Enter to skip): ");
        String notes = scanner.nextLine().trim();
        Appointment appointment = new Appointment(appointmentType, notes, appointmentDate);
        pets.get(id).addAppointment(appointment);
        System.out.println("Appointment scheduled successfully: " + id);
    }

    private static void displayRecords() {

        System.out.print("Options 1 - 4: ");
        System.out.println("1. All registered pets ");
        System.out.println("2. All appointments for a specific pet ");
        System.out.println("3. Upcoming appointments for all pets ");
        System.out.println("4. ast appointment history for each pet ");
        System.out.print("Enter your choice: ");
        String option = scanner.nextLine().trim();
        switch(option){
            case "1":
                if(pets.isEmpty()){
                    System.out.println("No pets registered");
                    return;
                }
                for(Pet pet : pets.values()){
                    System.out.println(pet);
                }
                break;
            case "2":
                System.out.print("Enter pet ID: ");
                String id = scanner.nextLine().trim();
                if(pets.isEmpty()){
                    System.out.println("No pets registered");
                }
                if(!pets.containsKey(id)){
                    System.out.println("Pet ID " + id + " does not exist.");
                    return;
                }
                Pet selectedPet = pets.get(id);
                if (selectedPet.getAppointments().isEmpty()) {
                    System.out.println("No appointments for " + selectedPet.getName() + ".");
                } else {
                    for (Appointment appt : selectedPet.getAppointments()) {
                        System.out.println("  - " + appt);
                    }
                }
                break;
            case "3":
                LocalDateTime now = LocalDateTime.now();
                boolean found = false;

                System.out.println("\n=== Upcoming Appointments ===");
                for (Pet pet : pets.values()) {
                    for (Appointment appt : pet.getAppointments()) {
                        if (appt.getDateTime().isAfter(now)) {
                            System.out.println("Pet: " + pet.getName() + " (ID: " + pet.getId() + ") -> " + appt);
                            found = true;
                        }
                    }
                }

                if (!found) {
                    System.out.println("No upcoming appointments found.");
                }
                break;
            case "4":
                LocalDateTime nowPast = LocalDateTime.now();

                System.out.println("\n=== Past Appointment History ===");
                if (pets.isEmpty()) {
                    System.out.println("No pets registered.");
                } else {
                    for (Pet pet : pets.values()) {
                        System.out.println("\nPet: " + pet.getName() + " (ID: " + pet.getId() + ")");
                        boolean hasPast = false;

                        for (Appointment appt : pet.getAppointments()) {
                            if (appt.getDateTime().isBefore(nowPast)) {
                                System.out.println("  - " + appt);
                                hasPast = true;
                            }
                        }

                        if (!hasPast) {
                            System.out.println("  No past appointments.");
                        }
                    }
                }
                break;
            default:
                System.out.println("Invalid choice. Please enter a number from 1 to 5.");
        }
    }
    private static void generateReports() {
        if (pets.isEmpty()) {
            System.out.println("No pets registered.");
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime nextWeek = now.plusDays(7);
        LocalDateTime sixMonthsAgo = now.minusMonths(6);

        // 1. Upcoming appointments in the next week
        System.out.println("\n=== Upcoming Appointments (Next 7 Days) ===");
        boolean foundUpcoming = false;
        for (Pet pet : pets.values()) {
            for (Appointment appt : pet.getAppointments()) {
                LocalDateTime dt = appt.getDateTime();
                if (dt.isAfter(now) && dt.isBefore(nextWeek)) {
                    System.out.println("Pet: " + pet.getName() + " (ID: " + pet.getId() + ") -> " + appt);
                    foundUpcoming = true;
                }
            }
        }
        if (!foundUpcoming) {
            System.out.println("No appointments scheduled in the next 7 days.");
        }

        System.out.println("\n=== Pets Overdue for a Vet Visit (Last 6 Months) ===");
        boolean foundOverdue = false;
        for (Pet pet : pets.values()) {
            boolean hadRecentVetVisit = false;
            for (Appointment appt : pet.getAppointments()) {
                if (appt.getAppointmentType().equalsIgnoreCase("vet visit")
                        && appt.getDateTime().isAfter(sixMonthsAgo)
                        && !appt.getDateTime().isAfter(now)) {
                    hadRecentVetVisit = true;
                    break;
                }
            }
            if (!hadRecentVetVisit) {
                System.out.println("Pet: " + pet.getName() + " (ID: " + pet.getId()
                        + ", Owner: " + pet.getOwnerName() + ")");
                foundOverdue = true;
            }
        }
        if (!foundOverdue) {
            System.out.println("All pets have had a vet visit in the last 6 months.");
        }
    }
}
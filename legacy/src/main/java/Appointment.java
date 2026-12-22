import java.io.Serializable;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class Appointment implements Serializable
{
    private static final long serialVersionUID = 1L;
    private String appointmentType;
    private String notes;
    private LocalDateTime dateTime;
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public Appointment(String appointmentType, String notes, LocalDateTime dateTime) {
        if(appointmentType == null || dateTime == null || appointmentType.isEmpty()){
            throw new IllegalArgumentException("Invalid Arguments");
        }
        this.dateTime = dateTime;
        this.appointmentType = appointmentType;
        this.notes = notes;
    }

    @Override
    public String toString() {
        String formattedDate = (dateTime != null) ? dateTime.format(FORMATTER) : "N/A";
        return "Appointment{" +
                "appointmentType='" + appointmentType + '\'' +
                ", notes='" + notes + '\'' +
                ", dateTime='" + formattedDate + '\'' +
                '}';
    }

    public String getAppointmentType() {
        return appointmentType;
    }

    public void setAppointmentType(String appointmentType) {
        this.appointmentType = appointmentType;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getDateTime() {
        return dateTime;
    }

    public void setDateTime(LocalDateTime dateTime) {
        this.dateTime = dateTime;
    }
}

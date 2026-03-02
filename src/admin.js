import { supabase } from "./Supabase.js";

async function loadAppointments() {
  const tbody = document.querySelector("#appt-table tbody");


  tbody.innerHTML = "<tr><td colspan='7'>Loading...</td></tr>";

  try {
    const { data, error } = await supabase
      .from("appointments")
      .select(`
        id,
        start_ts,
        status,
        clinics(name),
        clients(name, phone, email),
        procedures(name, price)
      `)
      .order("start_ts", { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      tbody.innerHTML = "<tr><td colspan='7'>No appointments yet</td></tr>";
      return;
    }

    tbody.innerHTML = "";

    data.forEach((appt) => {
      const startDate = new Date(appt.start_ts);
      const dateStr = startDate.toLocaleDateString("es-CR");
      const timeStr = startDate.toLocaleTimeString("es-CR", { hour: "2-digit", minute: "2-digit" });

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${appt.clients?.name ?? "-"}</td>
        <td>${appt.clients?.phone ?? "-"}</td>
        <td>${appt.clinics?.name ?? "-"}</td>
        <td>${appt.procedures?.name ?? "-"}</td>
        <td>${dateStr}</td>
        <td>${timeStr}</td>
        <td>
          <button class="delete-btn" data-id="${appt.id}">Delete</button>
        </td>
      `;
      tbody.appendChild(row);
    });

   // delete stuff from table
    document.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const id = e.target.dataset.id;
        if (confirm("Are you sure you want to delete this booking?")) {
          const { error } = await supabase.from("appointments").delete().eq("id", id);
          if (error) {
            alert("Failed to delete booking");
            console.error(error);
          } else {
            await loadAppointments(); 
          }
        }
      });
    });

  } catch (err) {
    console.error("Error loading appointments:", err);
    tbody.innerHTML = "<tr><td colspan='7'>Error loading appointments</td></tr>";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadAppointments();
});

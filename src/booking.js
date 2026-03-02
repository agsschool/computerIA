import { supabase } from "./Supabase.js";

document.addEventListener("DOMContentLoaded", async () => {
  const clinicSelect = document.getElementById("clinic-select");
  const procedureSelect = document.getElementById("procedure-select");
  const form = document.getElementById("booking-form");
  const msg = document.getElementById("message");

  // Load clinics and procedures
  const { data: clinics, error: clinicsErr } = await supabase.from("clinics").select("*").order("id");
  const { data: procedures, error: procsErr } = await supabase.from("procedures").select("*").order("id");

  if (clinicsErr || procsErr) {
    msg.textContent = "Error al cargar datos. Por favor recarga la página.";
    console.error(clinicsErr || procsErr);
    return;
  }

  // dropdowns
  clinics.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.name;
    clinicSelect.appendChild(opt);
  });

  procedures.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.name} — ₡${Number(p.price).toLocaleString()} (${p.duration_minutes} min)`;
    procedureSelect.appendChild(opt);
  });

  // Form submission logic
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "Guardando...";

    const name = document.getElementById("client-name").value.trim();
    const phone = document.getElementById("client-phone").value.trim();
    const email = document.getElementById("client-email").value.trim();
    const clinic_id = Number(clinicSelect.value);
    const procedure_id = Number(procedureSelect.value);
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;

    if (!name || !phone || !date || !time || !clinic_id || !procedure_id) {
      msg.textContent = "Por favor completa los campos requeridos.";
      return;
    }

    // weekdays only (Mon–Fri)
    const selectedDate = new Date(date);
    const day = selectedDate.getUTCDay();
    if (day === 0 || day === 6) {
      msg.textContent = "Solo se permiten citas de lunes a viernes (10:00 - 20:00).";
      return;
    }

    //  10:00 -20:00
    const [hour, minute] = time.split(":").map(Number);
   if (hour < 10 || hour > 20 || (hour === 20 && minute > 0)) {
      msg.textContent = "Horario inválido. Solo se permiten citas entre 10:00 y 20:00.";
      return;
   }

    const startLocal = new Date(`${date}T${time}`);
    const selectedProcedure = procedures.find(p => p.id === procedure_id);
    const durationMin = selectedProcedure?.duration_minutes ?? 30;
    const endLocal = new Date(startLocal.getTime() + durationMin * 60000);

    try {
      // Check or insert client stuff
      let { data: foundClients } = await supabase.from("clients").select("id").eq("phone", phone).limit(1);
      let client_id;

      if (foundClients?.length) {
        client_id = foundClients[0].id;
      } else {
        const { data: newClient } = await supabase.from("clients")
          .insert([{ name, phone, email }])
          .select("id")
          .single();
        client_id = newClient.id;
      }

      // Prevent overlapping bookings
      const { data: existing, error: overlapErr } = await supabase
        .from("appointments")
        .select("*")
        .eq("clinic_id", clinic_id)
        .lte("start_ts", endLocal.toISOString())
        .gte("end_ts", startLocal.toISOString());

      if (overlapErr) {
        console.error(overlapErr);
        msg.textContent = "Error al verificar citas existentes.";
        return;
      }

      if (existing && existing.length > 0) {
        msg.textContent = "Ya existe una cita en este horario. Por favor elige otro.";
        return;
      }

      // Insert new appointment
      const { error: insertError } =
      
      await supabase.from("appointments").insert([{
        clinic_id,
        client_id,
        procedure_id,
        start_ts: startLocal.toISOString(),
        end_ts: endLocal.toISOString()
      }]);

      if (insertError) {
        console.error(insertError);
        msg.textContent = "Fallo al crear la cita.";
      } else {
        msg.textContent = "¡Cita creada con éxito!";
        form.reset();
      }

    } catch (err) {
      console.error(err);
      msg.textContent = "Fallo al crear la cita.";
    }
  });
});

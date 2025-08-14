import { sendEmail } from "@/lib/email";// /app/api/send-email/route.ts 
export function generateEmailHtml(formType: string, formData: any) {
    // Define a title and fields to include based on form type
    let title = "";
    let fields: { label: string; value: string | undefined }[] = [];

    switch (formType) {
        case "Booking Request":
            title = "New Booking Request";
            fields = [
                { label: "First Name", value: formData.firstName },
                { label: "Last Name", value: formData.lastName },
                { label: "Email", value: formData.email },
                { label: "Phone", value: formData.phone },
                { label: "Service Type", value: formData.service },
                { label: "Preferred Date", value: formData.date },
                { label: "Additional Details", value: formData.message },
            ];
            break;

        case "Quote Request":
            title = "New Quote Enquiry";
            fields = [
                { label: "Full Name", value: formData.name },
                { label: "Email", value: formData.email },
                { label: "Phone", value: formData.phone },
                { label: "Property Address", value: formData.address },
                { label: "Service Type", value: formData.service },
                { label: "Property Size (sq ft)", value: formData.size },
                { label: "Cleaning Frequency", value: formData.frequency },
                { label: "Additional Details", value: formData.details },
            ];
            break;

        case "Contact Form":
            title = "New Contact Form Submission";
            fields = [
                { label: "First Name", value: formData.firstName },
                { label: "Last Name", value: formData.lastName },
                { label: "Email", value: formData.email },
                { label: "Phone", value: formData.phone },
                { label: "Subject", value: formData.subject },
                { label: "Message", value: formData.message },
            ];
            break;

        default:
            title = "New Form Submission";
            fields = Object.entries(formData).map(([key, val]) => ({
                label: key,
                value: String(val),
            }));
    }

    // Create HTML for each field only if it has a value
    const fieldsHtml = fields
        .filter((field) => field.value && field.value.trim() !== "")
        .map(
            (field) =>
                `<p style="margin: 6px 0;"><strong>${field.label}:</strong> ${field.value}</p>`
        )
        .join("\n");

    return `
  <div style="font-family: Arial, sans-serif; background-color: #f9fafb; padding: 20px; color: #111;">
    <h2 style="color: #1E40AF; margin-bottom: 20px;">${title}</h2>
    ${fieldsHtml}
  </div>
  `;
}




export async function POST(req: Request) {
    try {
        const formData = await req.json();
        const formType = formData.formType || "Unknown";

        // Validate required fields here based on formType if needed

        const html = generateEmailHtml(formType, formData);

        await sendEmail({
            to: process.env.RECIPIENT_EMAIL!,
            subject: `${formType === "Booking Request" ? "New Booking Request" : formType === "Quote Request" ? "New Quote Enquiry" : "New Contact Form Submission"}`,
            html,
        });

        return new Response(JSON.stringify({ success: true }), { status: 200 });
    } catch (error) {
        console.error("Error in send-email route:", error);
        return new Response(JSON.stringify({ error: "Failed to send email" }), { status: 500 });
    }
}

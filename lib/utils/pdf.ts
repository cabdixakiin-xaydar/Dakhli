import jsPDF from "jspdf"
import html2canvas from "html2canvas"

/**
 * Generates and downloads a PDF from a given HTML element.
 * 
 * @param elementId The ID of the HTML element to capture.
 * @param fileName The name of the PDF file to save.
 */
export async function generatePDF(elementId: string, fileName: string) {
    const element = document.getElementById(elementId)
    if (!element) {
        console.error(`Element with ID ${elementId} not found.`)
        return
    }

    try {
        // Hide any elements with the 'no-pdf' class during capture
        const noPdfElements = element.querySelectorAll('.no-pdf')
        noPdfElements.forEach(el => (el as HTMLElement).style.display = 'none')

        const canvas = await html2canvas(element, {
            scale: 1.5, // Reduced scale for better mobile performance while maintaining quality
            useCORS: true,
            logging: false,
            backgroundColor: "#0a0a0a", // Matches Dakhli's dark background
        })

        // Restore hidden elements
        noPdfElements.forEach(el => (el as HTMLElement).style.display = '')

        const imgData = canvas.toDataURL("image/png")
        const pdf = new jsPDF({
            orientation: canvas.width > canvas.height ? "landscape" : "portrait",
            unit: "px",
            format: [canvas.width, canvas.height],
        })

        pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height)
        pdf.save(`${fileName}.pdf`)
    } catch (error) {
        console.error("PDF generation failed:", error)
        throw error
    }
}

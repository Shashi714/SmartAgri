import Disease from "../model/diseaseModel.js";

import PDFDocument from 'pdfkit';


export const generateDiseaseReport = async (req, res) => {
    try {
        // Fetch all diseases from the database
        const diseases = await Disease.find();

        if (diseases.length === 0) {
            return res.status(404).json({ message: "No diseases found" });
        }

        // Initialize PDF document
        const doc = new PDFDocument();
        let filename = "disease_report.pdf";

        // Set headers for the PDF response
        res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-type', 'application/pdf');
        doc.pipe(res); // Stream the generated PDF to the response

        // Draw green background for "SmartAgri"
        doc.rect(0, 0, doc.page.width, 100).fill('green'); // Green rectangle for background
        doc.fillColor('white').fontSize(24).text("SmartAgri", { align: 'center'});
        doc.moveDown();

        // Add current date
        const currentDate = new Date().toLocaleDateString();
        doc.fillColor('black').fontSize(12).text(`Date: ${currentDate}`, { align: 'right' });
        doc.moveDown();

        // Report Title
        doc.fontSize(20).text("Treatment Feedback Report", { align: 'center' });
        doc.moveDown();

        // Summary section
        const totalDiseases = diseases.length;
        doc.fontSize(14).text(`Total Feedbacks Reported: ${totalDiseases}`);
        doc.moveDown();

        // Group diseases by name and calculate ratings and feedback
        const diseaseMap = new Map();

        diseases.forEach(disease => {
            if (!diseaseMap.has(disease.disename)) {
                diseaseMap.set(disease.disename, {
                    count: 0,
                    totalRating: 0,
                    feedbacks: []
                });
            }
            const diseaseData = diseaseMap.get(disease.disename);
            diseaseData.count += 1;
            diseaseData.totalRating += disease.rating;
            diseaseData.feedbacks.push(disease.feedback);
        });

        // Table Header
        doc.fontSize(14).text("Treatment Feedback Details:", { underline: false });
        doc.moveDown();
        doc.moveDown();


        doc.fontSize(12);
        
        const tableTop = 250;
        const col1X = 50;  // Column 1 (Disease Name)
        const col2X = 250; // Column 2 (Total Feedbacks)
        const col3X = 400; // Column 3 (Avg Rating Percentage)

        // Draw table headers
        doc.text("Disease Name", col1X, tableTop);
        doc.text("Total Feedbacks", col2X, tableTop);
        doc.text("Avg Rating (%)", col3X, tableTop);
        doc.moveDown();

        // Draw table header line
        doc.moveTo(col1X, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        // Loop through the grouped diseases to render table rows
        let rowY = tableTop + 30; // Start position for table rows
        diseaseMap.forEach((diseaseData, diseaseName) => {
            const avgRatingPercentage = ((diseaseData.totalRating / (diseaseData.count * 5)) * 100).toFixed(2);

            // Draw table data
            doc.text(diseaseName, col1X, rowY); // Column 1
            doc.text(diseaseData.count.toString(), col2X, rowY); // Column 2
            doc.text(`${avgRatingPercentage}%`, col3X, rowY); // Column 3

            rowY += 20; // Move to the next row
        });

        doc.moveDown();

        // Finalize the PDF
        doc.end();
    } catch (error) {
        res.status(500).json({ message: "Error generating report", error: error.message });
    }
};



export const diseasegetAll = async(req, res) => {
    try{
        const diseaseData = await Disease.find();

        if(!diseaseData){
            return res.status(404).json({msg: "disease data not found"});
        }

        res.status(200).json(diseaseData);
    }catch(error){
        res.status(500).json({error: error});
    }
}
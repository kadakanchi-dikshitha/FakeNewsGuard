const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const PDFDocument = require("pdfkit")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})

// ---------------- INTERVIEW REPORT SCHEMA ----------------
const interviewReportSchema = z.object({
    matchScore: z.number(),
    technicalQuestions: z.array(z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string()
    })),
    behavioralQuestions: z.array(z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string()
    })),
    skillGaps: z.array(z.object({
        skill: z.string(),
        severity: z.enum(["low", "medium", "high"])
    })),
    preparationPlan: z.array(z.object({
        day: z.number(),
        focus: z.string(),
        tasks: z.array(z.string())
    })),
    title: z.string()
})

// ---------------- RESUME SCHEMA (NEW) ----------------
const resumeSchema = z.object({
    name: z.string(),
    contact: z.string(),
    summary: z.string(),
    skills: z.array(z.string()),
    projects: z.array(z.string()),
    experience: z.array(z.string()),
    education: z.array(z.string())
})

// ---------------- INTERVIEW REPORT FUNCTION ----------------
async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    try {
        const prompt = `Generate an interview report:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}`

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: zodToJsonSchema(interviewReportSchema),
            }
        })

        let data

        try {
            data = JSON.parse(response.text)
        } catch (err) {
            console.log("AI PARSE ERROR:", err)
            data = {}
        }

        return data

    } catch (err) {
        console.log("AI ERROR:", err.message)

        return {
            matchScore: 0,
            technicalQuestions: [],
            behavioralQuestions: [],
            skillGaps: [],
            preparationPlan: [],
            title: "Fallback Report"
        }
    }
}

// ---------------- RESUME PDF FUNCTION (FIXED 🔥) ----------------
async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    try {

        const prompt = `
Generate a professional resume in JSON format.

Rules:
- Include real candidate name from data
- Include contact details
- Keep content relevant to input
- No fake or generic content
- No markdown

Data:
${resume}
${selfDescription}
${jobDescription}
`

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: zodToJsonSchema(resumeSchema),
            }
        })

        let parsed

        try {
            parsed = JSON.parse(response.text)
        } catch (err) {
            console.log("RESUME PARSE ERROR:", err)
            throw new Error("AI parsing failed")
        }

        const doc = new PDFDocument({ margin: 50 })

        let buffers = []
        doc.on("data", buffers.push.bind(buffers))

        // HEADER
        doc.fontSize(16).text(parsed.name, { align: "center" })
        doc.moveDown(0.3)

        doc.fontSize(10).text(parsed.contact, { align: "center" })
        doc.moveDown(1)

        // SUMMARY
        doc.fontSize(13).text("PROFESSIONAL SUMMARY")
        doc.moveDown(0.3)
        doc.fontSize(11).text(parsed.summary)

        // SKILLS
        doc.moveDown(1)
        doc.fontSize(13).text("TECHNICAL SKILLS")
        parsed.skills.forEach(skill => {
            doc.fontSize(11).text("• " + skill)
        })

        // PROJECTS
        doc.moveDown(1)
        doc.fontSize(13).text("PROJECTS")
        parsed.projects.forEach(p => {
            doc.fontSize(11).text("• " + p)
        })

        // EXPERIENCE
        doc.moveDown(1)
        doc.fontSize(13).text("EXPERIENCE")
        parsed.experience.forEach(e => {
            doc.fontSize(11).text("• " + e)
        })

        // EDUCATION
        doc.moveDown(1)
        doc.fontSize(13).text("EDUCATION")
        parsed.education.forEach(e => {
            doc.fontSize(11).text("• " + e)
        })

        doc.end()

        return await new Promise((resolve) => {
            doc.on("end", () => {
                resolve(Buffer.concat(buffers))
            })
        })

    } catch (err) {
        console.log("PDF ERROR:", err.message)
        throw err
    }
}

module.exports = { generateInterviewReport, generateResumePdf }


































































// const { GoogleGenAI } = require("@google/genai")
// const { z } = require("zod")
// const { zodToJsonSchema } = require("zod-to-json-schema")
// const PDFDocument = require("pdfkit")

// const ai = new GoogleGenAI({
//     apiKey: process.env.GOOGLE_GENAI_API_KEY
// })

// const interviewReportSchema = z.object({
//     matchScore: z.number(),
//     technicalQuestions: z.array(z.object({
//         question: z.string(),
//         intention: z.string(),
//         answer: z.string()
//     })),
//     behavioralQuestions: z.array(z.object({
//         question: z.string(),
//         intention: z.string(),
//         answer: z.string()
//     })),
//     skillGaps: z.array(z.object({
//         skill: z.string(),
//         severity: z.enum(["low", "medium", "high"])
//     })),
//     preparationPlan: z.array(z.object({
//         day: z.number(),
//         focus: z.string(),
//         tasks: z.array(z.string())
//     })),
//     title: z.string()
// })

// async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
//     try {
//         if (!process.env.GOOGLE_GENAI_API_KEY) {
//             throw new Error("API KEY missing ❌");
//         }

//         const prompt = `Generate an interview report:
// Resume: ${resume}
// Self Description: ${selfDescription}
// Job Description: ${jobDescription}`;

//         const response = await ai.models.generateContent({
//             model: "gemini-3-flash-preview",
//             contents: prompt,
//             config: {
//                 responseMimeType: "application/json",
//                 responseSchema: zodToJsonSchema(interviewReportSchema),
//             }
//         });

//         let data;

//         try {
//             data = JSON.parse(response.text);
//         } catch (err) {
//             console.log("AI PARSE ERROR:", err);
//             data = {};
//         }

//         return data;

//     } catch (err) {
//         console.log("🚨 AI FULL ERROR:", err.message);

//         return {
//             matchScore: 0,
//             technicalQuestions: [],
//             behavioralQuestions: [],
//             skillGaps: [],
//             preparationPlan: [],
//             title: "Fallback Report"
//         };
//     }
// }


// async function generateResumePdf({ resume, selfDescription, jobDescription }) {
//     try {

//         const prompt = `
// Generate a clean professional resume in plain text.

// Rules:
// - No markdown (#, *, **)
// - No special symbols
// - Include candidate name, email and phone at the top
// - Proper sections:

// PROFESSIONAL SUMMARY
// TECHNICAL SKILLS
// PROJECTS
// EXPERIENCE
// EDUCATION

// Keep it simple and readable.

// Data:
// ${resume}
// ${selfDescription}
// ${jobDescription}
// `;

//         let aiText = "";

//         try {
//             const response = await ai.models.generateContent({
//                 model: "gemini-1.5-flash",
//                 contents: prompt
//             });

//             if (response?.text) {
//                 aiText = response.text;
//             } else if (response?.candidates?.length > 0) {
//                 aiText = response.candidates[0]?.content?.parts?.[0]?.text || "";
//             }

//         } catch (err) {
//             console.log("AI ERROR:", err.message);
//         }

//         // fallback (clean)
//         if (!aiText || aiText.length < 20) {
//             aiText = `
// PROFESSIONAL SUMMARY
// Motivated Computer Science student with strong interest in full stack development.

// TECHNICAL SKILLS
// JavaScript, React.js, Node.js, MongoDB

// PROJECTS
// AI-based Interview Platform
// Full Stack Web Application

// EXPERIENCE
// Fresher

// EDUCATION
// B.Tech in Computer Science
// `;
//         }

//         // clean text
//         aiText = aiText
//             .replace(/[#*`"]/g, "")
//             .replace(/\*\*/g, "")
//             .replace(/__/g, "")
//             .replace(/•/g, "-")
//             .replace(/\n{2,}/g, "\n")
//             .trim();

//         const doc = new PDFDocument({ margin: 50 });

//         let buffers = [];
//         doc.on("data", buffers.push.bind(buffers));

//         const lines = aiText.split("\n");

//         lines.forEach((line, index) => {
//             const text = line.trim();

//             if (!text) {
//                 doc.moveDown(0.5);
//                 return;
//             }

//             const upper = text.toUpperCase();

//             // first lines = header (name/contact)
//             if (index < 3) {
//                 doc.fontSize(12).text(text, { align: "center" });
//                 return;
//             }

//             // section headings
//             if (
//                 upper === "PROFESSIONAL SUMMARY" ||
//                 upper === "TECHNICAL SKILLS" ||
//                 upper === "PROJECTS" ||
//                 upper === "EXPERIENCE" ||
//                 upper === "EDUCATION"
//             ) {
//                 doc.moveDown(1);
//                 doc.fontSize(14).text(text);
//                 doc.moveDown(0.5);
//             }
//             // bullet points
//             else if (text.startsWith("-")) {
//                 doc.fontSize(11).text(`• ${text.replace("-", "").trim()}`);
//             }
//             // normal text
//             else {
//                 doc.fontSize(11).text(text);
//             }
//         });

//         doc.end();

//         return await new Promise((resolve) => {
//             doc.on("end", () => {
//                 resolve(Buffer.concat(buffers));
//             });
//         });

//     } catch (err) {
//         console.log("PDF ERROR:", err.message);
//         throw err;
//     }
// }

// module.exports = { generateInterviewReport, generateResumePdf }










































// const { GoogleGenAI } = require("@google/genai")
// const { z } = require("zod")
// const { zodToJsonSchema } = require("zod-to-json-schema")
// const puppeteer = require("puppeteer")
// const PDFDocument = require("pdfkit")

// async function generateResumePdf({ resume, selfDescription, jobDescription }) {
//     try {
//         const doc = new PDFDocument()

//         let buffers = []
//         doc.on("data", buffers.push.bind(buffers))

//         doc.fontSize(20).text("Resume", { align: "center" })
//         doc.moveDown()

//         doc.fontSize(14).text("Profile:")
//         doc.fontSize(12).text(selfDescription)
//         doc.moveDown()

//         doc.fontSize(14).text("Skills & Experience:")
//         doc.fontSize(12).text(resume)
//         doc.moveDown()

//         doc.fontSize(14).text("Target Role:")
//         doc.fontSize(12).text(jobDescription)

//         doc.end()

//         return await new Promise((resolve) => {
//             doc.on("end", () => {
//                 resolve(Buffer.concat(buffers))
//             })
//         })

//     } catch (err) {
//         console.log("PDF ERROR:", err)
//         throw err
//     }
// }

// const ai = new GoogleGenAI({
//     apiKey: process.env.GOOGLE_GENAI_API_KEY
// })


// const interviewReportSchema = z.object({
//     matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
//     technicalQuestions: z.array(z.object({
//         question: z.string().describe("The technical question can be asked in the interview"),
//         intention: z.string().describe("The intention of interviewer behind asking this question"),
//         answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
//     })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
//     behavioralQuestions: z.array(z.object({
//         question: z.string().describe("The technical question can be asked in the interview"),
//         intention: z.string().describe("The intention of interviewer behind asking this question"),
//         answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
//     })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
//     skillGaps: z.array(z.object({
//         skill: z.string().describe("The skill which the candidate is lacking"),
//         severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
//     })).describe("List of skill gaps in the candidate's profile along with their severity"),
//     preparationPlan: z.array(z.object({
//         day: z.number().describe("The day number in the preparation plan, starting from 1"),
//         focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
//         tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
//     })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
//     title: z.string().describe("The title of the job for which the interview report is generated"),
// })

// async function generateInterviewReport({ resume, selfDescription, jobDescription }) {


//     const prompt = `Generate an interview report for a candidate with the following details:
//                         Resume: ${resume}
//                         Self Description: ${selfDescription}
//                         Job Description: ${jobDescription}
// `

//     const response = await ai.models.generateContent({
//         model: "gemini-3-flash-preview",
//         contents: prompt,
//         config: {
//             responseMimeType: "application/json",
//             responseSchema: zodToJsonSchema(interviewReportSchema),
//         }
//     })

//     return JSON.parse(response.text)


// }



// async function generatePdfFromHtml(htmlContent) {
// const browser = await puppeteer.launch({
//     headless: true,
//     args: [
//         "--no-sandbox",
//         "--disable-setuid-sandbox",
//         "--disable-dev-shm-usage",
//         "--disable-gpu"
//     ]
// })

//     const page = await browser.newPage()
//     await page.setContent(htmlContent)

//     const pdfBuffer = await page.pdf({
//         format: "A4"
//     })

//     await browser.close()
//     return pdfBuffer
// }

// async function generateResumePdf({ resume, selfDescription, jobDescription }) {

//     try {
//         const html = `
//         <html>
//         <head>
//             <style>
//                 body { font-family: Arial; padding: 20px; }
//                 h1 { color: #333; }
//                 h2 { color: #555; }
//                 p { line-height: 1.5; }
//             </style>
//         </head>
//         <body>
//             <h1>Resume</h1>

//             <h2>Profile</h2>
//             <p>${selfDescription}</p>

//             <h2>Skills & Experience</h2>
//             <p>${resume}</p>

//             <h2>Target Role</h2>
//             <p>${jobDescription}</p>
//         </body>
//         </html>
//         `

//         const pdfBuffer = await generatePdfFromHtml(html)

//         return pdfBuffer

//     } catch (err) {
//         console.log("PDF ERROR:", err)
//         throw err
//     }
// }

// module.exports = { generateInterviewReport, generateResumePdf }
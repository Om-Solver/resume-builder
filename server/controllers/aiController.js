import Resume from "../models/Resume.js";
import ai from "../configs/ai.js";

// controller for enhancing a resume's professional summary
// POST: /api/ai/enhance-pro-sum
export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent) {
            return res.status(400).json({ message: 'Missing required fields' })
        }

        // Check OpenAI configuration
        if (!process.env.OPENAI_API_KEY) {
            console.error('OPENAI_API_KEY is not set')
            return res.status(500).json({ message: 'AI service configuration error. Please contact support.' })
        }

        if (!process.env.OPENAI_MODEL) {
            console.error('OPENAI_MODEL is not set')
            return res.status(500).json({ message: 'AI service configuration error. Please contact support.' })
        }

        console.log('Enhancing professional summary...')
        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                { role: "system", content: "You are an expert in resume writing. Your task is to enhance the professional summary of a resume. The summary should be only in 1-2 sentences also highlighting key skills, experience, and career objectives. Make it compelling and ATS-friendly. and only return text no options or anything else." },
                {
                    role: "user",
                    content: userContent,
                },
            ],
        })

        const enhancedContent = response.choices[0].message.content;
        
        if (!enhancedContent) {
            return res.status(400).json({ message: 'Failed to generate enhanced content. Please try again.' })
        }

        console.log('Professional summary enhanced successfully')
        return res.status(200).json({ enhancedContent })
    } catch (error) {
        console.error('Error enhancing professional summary:', error)
        
        // Handle OpenAI specific errors
        if (error?.status === 401) {
            return res.status(500).json({ message: 'AI service authentication failed. Please check API configuration.' })
        }
        if (error?.status === 429) {
            return res.status(429).json({ message: 'AI service rate limit exceeded. Please try again later.' })
        }
        if (error?.status === 400) {
            const errorMsg = error?.error?.message || error?.message || 'Invalid request to AI service'
            return res.status(400).json({ message: `AI service error: ${errorMsg}` })
        }
        if (error?.status === 500 || error?.status === 502 || error?.status === 503) {
            return res.status(503).json({ message: 'AI service is temporarily unavailable. Please try again later.' })
        }

        return res.status(400).json({ message: error?.message || 'An error occurred while enhancing the summary. Please try again.' })
    }
}

// controller for enhancing a resume's job description
// POST: /api/ai/enhance-job-desc
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent) {
            return res.status(400).json({ message: 'Missing required fields' })
        }

        // Check OpenAI configuration
        if (!process.env.OPENAI_API_KEY) {
            console.error('OPENAI_API_KEY is not set')
            return res.status(500).json({ message: 'AI service configuration error. Please contact support.' })
        }

        if (!process.env.OPENAI_MODEL) {
            console.error('OPENAI_MODEL is not set')
            return res.status(500).json({ message: 'AI service configuration error. Please contact support.' })
        }

        console.log('Enhancing job description...')
        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content: "You are an expert in resume writing. Your task is to enhance the job description of a resume. The job description should be only in 1-2 sentence also highlighting key responsibility and achievements. Use action verbs and quantifiable results where possible. Make it ATS-friendly. and only return text no options or anything else."
                },
                {
                    role: "user",
                    content: userContent,
                },
            ],
        })

        const enhancedContent = response.choices[0].message.content;
        
        if (!enhancedContent) {
            return res.status(400).json({ message: 'Failed to generate enhanced content. Please try again.' })
        }

        console.log('Job description enhanced successfully')
        return res.status(200).json({ enhancedContent })
    } catch (error) {
        console.error('Error enhancing job description:', error)
        
        // Handle OpenAI specific errors
        if (error?.status === 401) {
            return res.status(500).json({ message: 'AI service authentication failed. Please check API configuration.' })
        }
        if (error?.status === 429) {
            return res.status(429).json({ message: 'AI service rate limit exceeded. Please try again later.' })
        }
        if (error?.status === 400) {
            const errorMsg = error?.error?.message || error?.message || 'Invalid request to AI service'
            return res.status(400).json({ message: `AI service error: ${errorMsg}` })
        }
        if (error?.status === 500 || error?.status === 502 || error?.status === 503) {
            return res.status(503).json({ message: 'AI service is temporarily unavailable. Please try again later.' })
        }

        return res.status(400).json({ message: error?.message || 'An error occurred while enhancing the job description. Please try again.' })
    }
}

// Controller for uploading a resume to the database
// POST: /api/ai/upload-resume
export const uploadResume = async (req, res) => {
    try {
        console.log('Upload resume request received')
        console.log('Request body keys:', Object.keys(req.body))
        console.log('Title:', req.body.title)
        console.log('ResumeText type:', typeof req.body.resumeText)
        console.log('ResumeText length:', req.body.resumeText?.length || 0)
        console.log('UserId:', req.userId)

        const { resumeText, title } = req.body;
        const userId = req.userId;

        // Validate required fields
        if (!resumeText || (typeof resumeText === 'string' && resumeText.trim() === '')) {
            console.error('Validation failed: resumeText is missing or empty')
            return res.status(400).json({ message: 'Resume text is required. Please ensure the PDF file contains readable text.' })
        }

        if (!title || (typeof title === 'string' && title.trim() === '')) {
            console.error('Validation failed: title is missing or empty')
            return res.status(400).json({ message: 'Resume title is required' })
        }

        // Check OpenAI configuration
        if (!process.env.OPENAI_API_KEY) {
            console.error('OPENAI_API_KEY is not set')
            return res.status(500).json({ message: 'AI service configuration error. Please contact support.' })
        }

        if (!process.env.OPENAI_MODEL) {
            console.error('OPENAI_MODEL is not set')
            return res.status(500).json({ message: 'AI service configuration error. Please contact support.' })
        }

        console.log('OpenAI Model:', process.env.OPENAI_MODEL)
        console.log('Resume text length:', resumeText.length)

        const systemPrompt = "You are an expert AI Agent that extracts structured data from resumes. You MUST return ONLY valid JSON with no additional text, explanations, or markdown formatting."

        const userPrompt = `Extract data from this resume and return it as a valid JSON object with no additional text before or after:

${resumeText}

Return the data in this EXACT JSON structure (use empty strings or empty arrays if data is not available):

{
  "professional_summary": "",
  "skills": [],
  "personal_info": {
    "image": "",
    "full_name": "",
    "profession": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "website": ""
  },
  "experience": [
    {
      "company": "",
      "position": "",
      "start_date": "",
      "end_date": "",
      "description": "",
      "is_current": false
    }
  ],
  "project": [
    {
      "name": "",
      "type": "",
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "graduation_date": "",
      "gpa": ""
    }
  ]
}

IMPORTANT: Return ONLY the JSON object. Do not include any text, explanations, markdown code blocks, or formatting before or after the JSON.`

        console.log('Calling OpenAI API...')
        let response
        try {
            // Build the request parameters
            const requestParams = {
                model: process.env.OPENAI_MODEL,
                messages: [
                    {
                        role: "system",
                        content: systemPrompt
                    },
                    {
                        role: "user",
                        content: userPrompt,
                    },
                ],
            }

            // Only add response_format if the model supports it (GPT-4 and newer)
            // Check if model name contains 'gpt-4' or 'gpt-3.5-turbo' (some versions support it)
            const modelName = process.env.OPENAI_MODEL.toLowerCase()
            let useJsonFormat = false
            if (modelName.includes('gpt-4') || modelName.includes('gpt-3.5-turbo')) {
                // Use json_object (with underscore) for OpenAI API
                requestParams.response_format = { type: 'json_object' }
                useJsonFormat = true
            }

            console.log('Request params (without messages content):', {
                model: requestParams.model,
                response_format: requestParams.response_format,
                messageCount: requestParams.messages.length,
                useJsonFormat: useJsonFormat
            })

            try {
                response = await ai.chat.completions.create(requestParams)
                console.log('OpenAI API call successful')
            } catch (firstAttemptError) {
                // If the error is about response_format and we're using it, try without it
                const errorMsg = firstAttemptError?.message || firstAttemptError?.error?.message || ''
                if (useJsonFormat && (errorMsg.includes('response_format') || errorMsg.includes('json') || firstAttemptError?.status === 400)) {
                    console.log('First attempt failed, retrying without response_format...')
                    delete requestParams.response_format
                    // Update the prompt to be even more explicit about JSON format
                    const jsonPrompt = userPrompt + '\n\nCRITICAL: You MUST return ONLY a valid JSON object. Do not include any text, markdown, code blocks, or explanations. Start with { and end with }. Return nothing else.'
                    requestParams.messages[1].content = jsonPrompt
                    response = await ai.chat.completions.create(requestParams)
                    console.log('OpenAI API call successful (without response_format)')
                } else {
                    // Re-throw the error to be handled by the outer catch block
                    throw firstAttemptError
                }
            }
        } catch (openAIError) {
            console.error('=== OpenAI API Error Details ===')
            console.error('Error type:', typeof openAIError)
            console.error('Error constructor:', openAIError?.constructor?.name)
            console.error('Error status:', openAIError?.status)
            console.error('Error statusCode:', openAIError?.statusCode)
            console.error('Error code:', openAIError?.code)
            console.error('Error message:', openAIError?.message)
            console.error('Error response:', openAIError?.response)
            console.error('Error error:', openAIError?.error)
            console.error('Error body:', openAIError?.body)
            console.error('Full error keys:', Object.keys(openAIError || {}))
            
            // Try to extract error details from various possible locations
            let errorMessage = 'Unknown AI service error'
            let errorStatus = openAIError?.status || openAIError?.statusCode || 400
            
            if (openAIError?.error?.message) {
                errorMessage = openAIError.error.message
            } else if (openAIError?.message) {
                errorMessage = openAIError.message
            } else if (openAIError?.response?.data?.message) {
                errorMessage = openAIError.response.data.message
            } else if (openAIError?.response?.data?.error?.message) {
                errorMessage = openAIError.response.data.error.message
            }
            
            console.error('Extracted error message:', errorMessage)
            console.error('Extracted error status:', errorStatus)
            
            // Handle specific error status codes
            if (errorStatus === 401) {
                return res.status(500).json({ message: 'AI service authentication failed. Please check API key configuration.' })
            }
            if (errorStatus === 429) {
                return res.status(429).json({ message: 'AI service rate limit exceeded. Please try again later.' })
            }
            if (errorStatus === 400) {
                // For 400 errors, provide more helpful message
                if (errorMessage.includes('json') || errorMessage.includes('response_format')) {
                    return res.status(400).json({ message: 'AI service error: The selected model may not support JSON format. Please check your model configuration.' })
                }
                return res.status(400).json({ message: `AI service error: ${errorMessage}` })
            }
            if (errorStatus === 500 || errorStatus === 502 || errorStatus === 503) {
                return res.status(503).json({ message: 'AI service is temporarily unavailable. Please try again later.' })
            }
            
            // Return the extracted error message
            return res.status(400).json({ message: `AI service error: ${errorMessage}` })
        }

        const extractedData = response.choices[0].message.content;
        
        if (!extractedData) {
            console.error('No data extracted from OpenAI response')
            return res.status(400).json({ message: 'Failed to extract data from resume. Please try again.' })
        }

        console.log('OpenAI response length:', extractedData.length)
        console.log('OpenAI response preview (first 500 chars):', extractedData.substring(0, 500))
        console.log('OpenAI response preview (last 500 chars):', extractedData.substring(Math.max(0, extractedData.length - 500)))

        let parsedData
        let cleanedData = extractedData.trim() // Define outside try block for error handling
        
        try {
            // Try to parse the JSON directly first
            parsedData = JSON.parse(extractedData)
            console.log('JSON parsed successfully')
        } catch (parseError) {
            console.error('JSON parsing error:', parseError.message)
            console.error('Extracted data type:', typeof extractedData)
            console.error('Extracted data length:', extractedData.length)
            console.error('Full extracted data:', extractedData)
            
            // Try to extract JSON from the response if it's wrapped in text
            try {
                // Remove markdown code blocks if present
                cleanedData = extractedData.trim()
                
                // Remove ```json and ``` markers
                cleanedData = cleanedData.replace(/^```json\s*/i, '')
                cleanedData = cleanedData.replace(/^```\s*/i, '')
                cleanedData = cleanedData.replace(/\s*```$/i, '')
                cleanedData = cleanedData.trim()
                
                // Try to find JSON object in the text (match from first { to last })
                const jsonMatch = cleanedData.match(/\{[\s\S]*\}/)
                if (jsonMatch) {
                    console.log('Found JSON object in response, attempting to parse...')
                    parsedData = JSON.parse(jsonMatch[0])
                    console.log('JSON extracted and parsed successfully from wrapped text')
                } else {
                    // Try to find JSON object with better regex (handles nested braces)
                    let braceCount = 0
                    let startIdx = -1
                    let endIdx = -1
                    
                    for (let i = 0; i < cleanedData.length; i++) {
                        if (cleanedData[i] === '{') {
                            if (startIdx === -1) startIdx = i
                            braceCount++
                        } else if (cleanedData[i] === '}') {
                            braceCount--
                            if (braceCount === 0 && startIdx !== -1) {
                                endIdx = i
                                break
                            }
                        }
                    }
                    
                    if (startIdx !== -1 && endIdx !== -1) {
                        const jsonStr = cleanedData.substring(startIdx, endIdx + 1)
                        console.log('Found JSON object using brace matching, attempting to parse...')
                        parsedData = JSON.parse(jsonStr)
                        console.log('JSON extracted and parsed successfully using brace matching')
                    } else {
                        throw new Error('No JSON object found in response')
                    }
                }
            } catch (extractionError) {
                console.error('Failed to extract JSON from response:', extractionError.message)
                console.error('Attempted cleaned data (first 1000 chars):', cleanedData.substring(0, 1000))
                
                // Return a more helpful error message with the actual response for debugging
                return res.status(400).json({ 
                    message: 'Failed to parse AI response. The AI may have returned invalid JSON. Please try uploading again or contact support if the issue persists.',
                    debug: process.env.NODE_ENV === 'development' ? {
                        responsePreview: cleanedData.substring(0, 500),
                        error: extractionError.message
                    } : undefined
                })
            }
        }

        // Validate parsed data structure
        console.log('Validating parsed data structure...')
        console.log('Parsed data keys:', Object.keys(parsedData))
        
        // Ensure required fields exist with proper defaults
        const resumeData = {
            professional_summary: parsedData.professional_summary || '',
            skills: Array.isArray(parsedData.skills) ? parsedData.skills : [],
            personal_info: {
                image: parsedData.personal_info?.image || '',
                full_name: parsedData.personal_info?.full_name || '',
                profession: parsedData.personal_info?.profession || '',
                email: parsedData.personal_info?.email || '',
                phone: parsedData.personal_info?.phone || '',
                location: parsedData.personal_info?.location || '',
                linkedin: parsedData.personal_info?.linkedin || '',
                website: parsedData.personal_info?.website || '',
            },
            experience: Array.isArray(parsedData.experience) ? parsedData.experience : [],
            project: Array.isArray(parsedData.project) ? parsedData.project : [],
            education: Array.isArray(parsedData.education) ? parsedData.education : [],
        }

        console.log('Creating resume in database...')
        const newResume = await Resume.create({ userId, title, ...resumeData })
        console.log('Resume created successfully with ID:', newResume._id)

        res.json({ resumeId: newResume._id })
    } catch (error) {
        console.error('Upload resume error:', error)
        console.error('Error name:', error.name)
        console.error('Error message:', error.message)
        console.error('Error stack:', error.stack)
        console.error('Full error:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2))
        
        // Handle MongoDB validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: `Validation error: ${error.message}` })
        }
        
        // Handle MongoDB duplicate key errors
        if (error.code === 11000) {
            return res.status(400).json({ message: 'A resume with this title already exists. Please use a different title.' })
        }

        // Handle other errors
        return res.status(500).json({ message: error.message || 'An unexpected error occurred while processing your resume. Please try again.' })
    }
}

export interface Solution {
  initial_thoughts: string[]
  thought_steps: string[]
  description: string
  code: string
}

export interface SolutionsResponse {
  [key: string]: Solution
}

export interface ProblemStatementData {
  question_type?: "MCQ" | "CODING" | "UNKNOWN"

mcqs?: Array<{
  question_number: number
  question: string
  options: Array<{
    label: string
    text: string
  }>
}>

mcq_answers?: Array<{
  question_number: number
  answer: string
  answer_text: string
}>

  problem_statement: string
  input_format: {
    description: string
    parameters: any[]
  }
  output_format: {
    description: string
    type: string
    subtype: string
  }
  complexity: {
    time: string
    space: string
  }
  test_cases: any[]
  validation_type: string
  difficulty: string
}

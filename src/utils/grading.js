export const DEFAULT_GRADE_SCALE = [
  { min: 80, grade: 'A+', points: 4.0, division: '1st' },
  { min: 70, grade: 'A', points: 3.7, division: '1st' },
  { min: 60, grade: 'B', points: 3.3, division: '1st' },
  { min: 50, grade: 'C', points: 3.0, division: '2nd' },
  { min: 40, grade: 'D', points: 2.0, division: '2nd' },
  { min: 33, grade: 'E', points: 1.0, division: '3rd' },
  { min: 0, grade: 'F', points: 0.0, division: 'Fail' },
];

/** Mirrors the backend's getGradeFromMarks (src/utils/grading.js) for live client-side preview. */
export function getGradeFromMarks(obtained, maxMarks = 100, passPercentage = 33, scale = DEFAULT_GRADE_SCALE) {
  const percentage = maxMarks > 0 ? (obtained / maxMarks) * 100 : 0;
  const passMarks = (maxMarks * passPercentage) / 100;
  const isPassed = obtained >= passMarks;

  let gradeInfo = scale[scale.length - 1];
  for (const g of scale) {
    if (percentage >= g.min) {
      gradeInfo = g;
      break;
    }
  }

  return {
    percentage: Math.round(percentage * 100) / 100,
    grade: isPassed ? gradeInfo.grade : 'F',
    isPassed,
  };
}

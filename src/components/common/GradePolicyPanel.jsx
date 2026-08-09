/**
 * Shown before marks entry: total/theory/practical/passing marks + credit hours (if applicable)
 * and the grade-band legend, so a teacher/admin knows the policy before typing anything in.
 *
 * @param {object} props
 * @param {number} [props.theoryMax]
 * @param {number} [props.practicalMax]
 * @param {number} [props.internalMax]
 * @param {number} [props.passPercentage]
 * @param {number} [props.creditHours]
 * @param {{min:number, grade:string, division:string}[]} props.gradeScale
 */
export default function GradePolicyPanel({ theoryMax, practicalMax, internalMax, passPercentage, creditHours, gradeScale = [] }) {
  const total = Number(theoryMax || 0) + Number(practicalMax || 0) + Number(internalMax || 0);
  const passMarks = total ? Math.round((total * (passPercentage || 0)) / 100) : null;

  return (
    <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <span className="font-semibold text-gray-900">Total: {total}</span>
        {theoryMax != null && <span className="text-gray-600">Theory: {theoryMax}</span>}
        {practicalMax != null && <span className="text-gray-600">Practical: {practicalMax}</span>}
        {internalMax != null && <span className="text-gray-600">Internal: {internalMax}</span>}
        {passPercentage != null && (
          <span className="text-gray-600">Passing: {passMarks} ({passPercentage}%)</span>
        )}
        {creditHours != null && <span className="text-gray-600">Credit Hours: {creditHours}</span>}
      </div>
      {gradeScale.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {gradeScale.map((band, i) => {
            const nextMin = gradeScale[i - 1]?.min;
            const rangeLabel = nextMin != null ? `${band.min}–${nextMin - 1}` : `${band.min}+`;
            return (
              <span
                key={band.grade}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-gray-700 ring-1 ring-orange-200"
              >
                <strong className="text-orange-700">{band.grade}</strong> = {rangeLabel}%
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

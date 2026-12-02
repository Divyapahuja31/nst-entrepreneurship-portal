import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DEFAULT_GRADE_LEGEND,
  gradeLayoutError,
  normalizeGradeLayout,
  reportNumericSummary,
} from './reportCards.js'

const layout = {
  mode: 'numeric',
  terms: [
    {
      id: 'term-1',
      name: 'Term 1',
      assessments: [
        { id: 'marks', name: 'Marks', max: 20, showAverage: true },
        { id: 'practice', name: 'Practice', max: 100, showAverage: false },
        { id: 'final', name: 'Final', max: 100, showAverage: true },
      ],
    },
  ],
  subjects: [{ name: 'Eating', max: 10 }],
}

test('totals every numeric column and averages the totals, including zeros', () => {
  const rows = [
    ['Eating', '10.5', '60', ''],
    ['Dancing', ' 13.5 ', '70', 'invalid'],
    ['Music', '0', '85', ''],
    ['Reading', '  ', '90', ''],
    ['Writing', '21', '90', ''],
    ['  ', '6', '100', '50'],
    ['Eating', '4.5', '70', ''],
  ]
  // Eating's maximum is 10: 10.5 and 70 are invalid for that subject.
  assert.deepEqual(reportNumericSummary(layout, rows), {
    totals: [18, 335, null],
    average: 176.5,
  })
  assert.deepEqual(reportNumericSummary({ ...layout, mode: 'letter' }, rows), {
    totals: [],
    average: null,
  })
  assert.deepEqual(reportNumericSummary(undefined, rows), {
    totals: [],
    average: null,
  })
})

test('averages column sums, rather than individual cells or column means', () => {
  const numeric = {
    mode: 'numeric',
    terms: [{ assessments: [{ max: 100 }, { max: 100 }] }],
  }
  assert.deepEqual(
    reportNumericSummary(numeric, [
      ['A', '10', '20'],
      ['B', '30', '40'],
    ]),
    {
      totals: [40, 60],
      average: 50,
    }
  )
  assert.deepEqual(reportNumericSummary(numeric, [['A', '0', '']]), {
    totals: [0, null],
    average: 0,
  })
  assert.deepEqual(reportNumericSummary(numeric, [['A', '', '']]), {
    totals: [null, null],
    average: null,
  })
})

test('ignores old average visibility flags so every numeric column gets a total', () => {
  const normalized = normalizeGradeLayout(layout)
  assert.equal(gradeLayoutError(layout), '')
  assert.equal('showAverage' in normalized.terms[0].assessments[0], false)
  assert.deepEqual(
    reportNumericSummary(normalized, [['Eating', '8', '7', '']]),
    {
      totals: [8, 7, null],
      average: 7.5,
    }
  )
})

test('a hidden subject maximum does not prevent using letter grades', () => {
  const subjects = [{ name: 'Eating', max: '', description: 'Sample notes' }]
  assert.match(gradeLayoutError({ ...layout, subjects }), /maximum mark/)

  const letters = {
    ...layout,
    mode: 'letter',
    subjects,
    legend: DEFAULT_GRADE_LEGEND,
  }
  assert.equal(gradeLayoutError(letters), '')
  assert.deepEqual(normalizeGradeLayout(letters).subjects, [
    { name: 'Eating', max: 100, description: 'Sample notes' },
  ])
})

test('totals older numeric cards without an average setting', () => {
  const monthly = {
    mode: 'numeric',
    terms: [1, 2].map(month => ({
      id: `month-${month}`,
      name: `Month ${month}`,
      assessments: [{ id: `marks-${month}`, name: 'Marks', max: 100 }],
    })),
  }
  const rows = [
    ['Execution & Product', '6', ''],
    ['Customer & Market', '8', ''],
    ['Business & Metrics', '8', ''],
    ['Founder Behaviour', '9', ''],
  ]
  assert.deepEqual(reportNumericSummary(monthly, rows), {
    totals: [31, null],
    average: 31,
  })
})

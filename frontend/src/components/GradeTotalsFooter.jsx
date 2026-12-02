import { TableCell, TableFooter, TableRow } from '@mui/material'
import { reportNumericSummary } from '@nst/shared/reportCards.js'
import { SubjectCell } from './GradeTableHead'

const markFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
})

export default function GradeTotalsFooter({ layout, rows, actions = false }) {
  const { totals, average } = reportNumericSummary(layout, rows)
  if (!totals.length) {
    return null
  }

  const emphasis = { fontWeight: 600, color: 'text.primary' }
  return (
    <TableFooter>
      <TableRow sx={{ bgcolor: 'background.default' }}>
        <SubjectCell
          component="th"
          scope="row"
          sx={{ ...emphasis, bgcolor: 'background.default' }}
        >
          Total
        </SubjectCell>
        {totals.map((total, index) => (
          <TableCell key={index} align="center" sx={emphasis}>
            {total === null ? '—' : markFormat.format(total)}
          </TableCell>
        ))}
        {actions && <TableCell />}
      </TableRow>
      <TableRow>
        <SubjectCell component="th" scope="row" sx={emphasis}>
          Average of totals
        </SubjectCell>
        <TableCell colSpan={totals.length} align="center" sx={emphasis}>
          {average === null ? '—' : markFormat.format(average)}
        </TableCell>
        {actions && <TableCell />}
      </TableRow>
    </TableFooter>
  )
}

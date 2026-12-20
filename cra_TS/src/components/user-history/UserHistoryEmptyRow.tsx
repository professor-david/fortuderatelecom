import { TableRow, TableCell } from '@mui/material';
import EmptyContent from '../empty-content';

// ----------------------------------------------------------------------

type Props = {
  colSpan: number;
  title?: string;
  description?: string;
  img?: string;
};

export default function UserHistoryEmptyRow({
  colSpan,
  title = 'No Transactions',
  description = 'No transactions found for your current filter.',
  img = '/assets/illustrations/illustration_no_transactions.png',
}: Props) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} sx={{ borderBottom: 'none', py: 6 }}>
        <EmptyContent
          title={title}
          description={description}
          img={img}
          sx={{
            height: 'auto',
            py: 4,
            '& .wrapper, & img, & span': { maxHeight: 220 },
            '& img': { height: 200, objectFit: 'contain' },
          }}
        />
      </TableCell>
    </TableRow>
  );
}

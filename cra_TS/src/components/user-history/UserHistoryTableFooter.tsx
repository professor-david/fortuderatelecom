import TablePaginationCustom from '../table/TablePaginationCustom';

// ----------------------------------------------------------------------

type Props = {
  count: number;
  page: number; // 1-based
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
  dense: boolean;
  onChangeDense: (dense: boolean) => void;
  rowsPerPageOptions?: number[];
};

export default function UserHistoryTableFooter({
  count,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  dense,
  onChangeDense,
  rowsPerPageOptions = [5, 10, 25, 50],
}: Props) {
  return (
    <TablePaginationCustom
      count={count}
      page={Math.max(0, page - 1)}
      rowsPerPage={rowsPerPage}
      onPageChange={(_, next) => onPageChange(next + 1)}
      onRowsPerPageChange={(e) => {
        onRowsPerPageChange(parseInt(e.target.value, 10));
        onPageChange(1);
      }}
      rowsPerPageOptions={rowsPerPageOptions}
      dense={dense}
      onChangeDense={(e) => onChangeDense(e.target.checked)}
    />
  );
}

import { Typography } from '@mui/material';

// ----------------------------------------------------------------------

type Props = {
  value?: string | null;
  /** Soft cap so the column stays readable; text still wraps fully inside. */
  maxWidth?: number;
  minWidth?: number;
};

/**
 * Full message / API response — same readable wrap style as
 * transaction summary Description.
 */
export default function UserHistoryMessageCell({
  value,
  maxWidth = 480,
  minWidth = 320,
}: Props) {
  const text = (value ?? '').toString().trim();
  if (!text) {
    return (
      <Typography variant="body2" color="text.disabled">
        —
      </Typography>
    );
  }

  return (
    <Typography
      variant="body2"
      component="div"
      sx={{
        minWidth,
        maxWidth,
        whiteSpace: 'normal',
        wordBreak: 'break-word',
        overflowWrap: 'anywhere',
        lineHeight: 1.55,
      }}
    >
      {text}
    </Typography>
  );
}

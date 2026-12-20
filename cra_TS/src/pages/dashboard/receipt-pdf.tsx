/* eslint-disable jsx-a11y/alt-text */
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  Image,
  Font,
  Svg,
  Circle,
  Path,
  Line,
  G,
} from '@react-pdf/renderer';
import { isTxFail, isTxProcessing, isTxSuccess, type FlagValue } from '../../constants/statusFlags';

// ----------------------------------------------------------------------

const assetOrigin = typeof window !== 'undefined' ? window.location.origin : '';

Font.register({
  family: 'NotoSans',
  fonts: [
    { src: `${assetOrigin}/fonts/NotoSans-Regular.ttf`, fontWeight: 'normal' },
    { src: `${assetOrigin}/fonts/NotoSans-Bold.ttf`, fontWeight: 'bold' },
  ],
});

Font.registerHyphenationCallback((word) => [word]);

export type ReceiptPdfRow = {
  label: string;
  value: string;
};

type Props = {
  appName: string;
  title: string;
  amount: string;
  transid: string;
  status: FlagValue;
  statusLabel: string;
  rows: ReceiptPdfRow[];
  supportPhone?: string;
  logoSrc?: string;
};

const BRAND = '#1A3353';
const SUCCESS = '#118D57';
const WARNING = '#B76E00';
const DANGER = '#B71D18';

/** Narrower than full A4 so the receipt doesn't feel stretched */
const PAGE_WIDTH = 480;
const PAGE_HEIGHT = 700;

const styles = StyleSheet.create({
  page: {
    width: PAGE_WIDTH,
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 28,
    fontFamily: 'NotoSans',
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  watermarkLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  watermarkText: {
    position: 'absolute',
    fontSize: 22,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: BRAND,
    opacity: 0.045,
    transform: 'rotate(-32deg)',
    letterSpacing: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E7EBF0',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 10,
    marginRight: 12,
  },
  appName: {
    fontSize: 15,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: BRAND,
  },
  subtitle: {
    fontSize: 9,
    color: '#637381',
    marginTop: 2,
  },
  statusBadge: {
    fontSize: 9,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  amountBlock: {
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 2,
  },
  amountLabel: {
    fontSize: 9,
    color: '#637381',
    marginBottom: 4,
  },
  amount: {
    fontSize: 24,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: BRAND,
  },
  transid: {
    marginTop: 5,
    fontSize: 9,
    color: '#637381',
  },
  title: {
    fontSize: 11,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: BRAND,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F5',
  },
  rowLabel: {
    fontSize: 9,
    color: '#637381',
    width: '40%',
  },
  rowValue: {
    fontSize: 9,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: '#212B36',
    width: '58%',
    textAlign: 'right',
  },
  footer: {
    marginTop: 22,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 8,
    color: '#637381',
    textAlign: 'center',
  },
  stampFloat: {
    position: 'absolute',
    right: 48,
    top: 118,
    width: 118,
    height: 118,
  },
  stampInnerCopy: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    transform: 'rotate(-14deg)',
    paddingHorizontal: 18,
  },
  stampTag: {
    fontSize: 7,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  stampBrand: {
    fontSize: 11,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    letterSpacing: 1.1,
    textAlign: 'center',
    marginTop: 3,
  },
  stampLine: {
    width: 44,
    height: 1.4,
    marginVertical: 4,
  },
  stampStatus: {
    fontSize: 8,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    letterSpacing: 1.1,
    textAlign: 'center',
  },
  stampVerified: {
    fontSize: 6,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    letterSpacing: 1,
    textAlign: 'center',
    marginTop: 3,
    opacity: 0.88,
  },
});

function getStatusColors(status: FlagValue) {
  if (isTxSuccess(status)) {
    return { accent: SUCCESS, badge: SUCCESS };
  }
  if (isTxProcessing(status)) {
    return { accent: WARNING, badge: WARNING };
  }
  if (isTxFail(status)) {
    return { accent: DANGER, badge: DANGER };
  }
  return { accent: '#637381', badge: '#637381' };
}

function Watermark({ appName }: { appName: string }) {
  const label = (appName || 'fortuderatelecom').toUpperCase();
  const positions = [
    { top: 70, left: 16 },
    { top: 160, left: 120 },
    { top: 250, left: 30 },
    { top: 340, left: 140 },
    { top: 430, left: 40 },
    { top: 520, left: 110 },
    { top: 600, left: 24 },
  ];

  return (
    <View style={styles.watermarkLayer} fixed>
      {positions.map((pos, index) => (
        <Text
          key={`${pos.top}-${pos.left}-${index}`}
          style={[styles.watermarkText, { top: pos.top, left: pos.left }]}
        >
          {label}
        </Text>
      ))}
    </View>
  );
}

function CrackedfortuderatelecomStamp({
  appName,
  statusLabel,
  accent,
}: {
  appName: string;
  statusLabel: string;
  accent: string;
}) {
  const brand = (appName || 'fortuderatelecom').toUpperCase();
  const status = statusLabel.toUpperCase();
  const ink = accent;
  const size = 118;

  return (
    <View style={styles.stampFloat} wrap={false}>
      <Svg width={size} height={size} viewBox="0 0 160 160">
        <G>
          <Circle cx="80" cy="80" r="54" fill={ink} opacity={0.05} />
          <Circle
            cx="80"
            cy="80"
            r="68"
            fill="none"
            stroke={ink}
            strokeWidth="5.2"
            strokeDasharray="58,10,42,14,50,12,36,16"
            opacity={0.95}
          />
          <Circle
            cx="80"
            cy="80"
            r="62"
            fill="none"
            stroke={ink}
            strokeWidth="1.4"
            strokeDasharray="28,8,40,10,22,12,34,9"
            opacity={0.7}
          />
          <Circle
            cx="80"
            cy="80"
            r="48"
            fill="none"
            stroke={ink}
            strokeWidth="2.8"
            strokeDasharray="40,8,30,11,36,9,24,10"
            opacity={0.9}
          />
          <Line x1="118" y1="28" x2="132" y2="44" stroke={ink} strokeWidth="2" opacity={0.45} />
          <Line x1="128" y1="96" x2="142" y2="112" stroke={ink} strokeWidth="1.7" opacity={0.38} />
          <Line x1="34" y1="122" x2="50" y2="138" stroke={ink} strokeWidth="1.9" opacity={0.42} />
          <Line x1="22" y1="52" x2="38" y2="38" stroke={ink} strokeWidth="1.6" opacity={0.36} />
          <Path d="M96 22 L104 40 L94 48" stroke={ink} strokeWidth="1.5" fill="none" opacity={0.48} />
        </G>
      </Svg>

      <View style={styles.stampInnerCopy}>
        <Text style={[styles.stampTag, { color: ink, opacity: 0.92 }]}>OFFICIAL</Text>
        <Text style={[styles.stampBrand, { color: ink }]}>
          {brand.length > 10 ? brand.slice(0, 10) : brand}
        </Text>
        <View style={[styles.stampLine, { backgroundColor: ink, opacity: 0.78 }]} />
        <Text style={[styles.stampStatus, { color: ink }]}>
          {status.length > 12 ? status.slice(0, 12) : status}
        </Text>
        <Text style={[styles.stampVerified, { color: ink }]}>VERIFIED</Text>
      </View>
    </View>
  );
}

export default function ReceiptPDF({
  appName,
  title,
  amount,
  transid,
  status,
  statusLabel,
  rows,
  supportPhone,
  logoSrc,
}: Props) {
  const colors = getStatusColors(status);
  const resolvedLogo = logoSrc || `${assetOrigin}/logo/receipt-logo.png`;

  return (
    <Document>
      <Page size={[PAGE_WIDTH, PAGE_HEIGHT]} style={styles.page}>
        <Watermark appName={appName} />

        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image source={resolvedLogo} style={styles.logo} />
            <View>
              <Text style={styles.appName}>{appName || 'Receipt'}</Text>
              <Text style={styles.subtitle}>{title}</Text>
            </View>
          </View>
          <Text style={[styles.statusBadge, { backgroundColor: colors.badge }]}>{statusLabel}</Text>
        </View>

        <View style={styles.amountBlock}>
          <Text style={styles.amountLabel}>Amount</Text>
          <Text style={styles.amount}>{amount}</Text>
          <Text style={styles.transid}>{transid}</Text>
        </View>

        <CrackedfortuderatelecomStamp
          appName={appName}
          statusLabel={statusLabel}
          accent={colors.accent}
        />

        <Text style={styles.title}>Transaction Details</Text>
        {rows.map((row) => (
          <View key={`${row.label}-${row.value}`} style={styles.row} wrap={false}>
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Text style={styles.rowValue}>{row.value}</Text>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Thank you for using {appName || 'our'} services.
          </Text>
          {supportPhone ? (
            <Text style={[styles.footerText, { marginTop: 4 }]}>
              Support WhatsApp: {supportPhone}
            </Text>
          ) : null}
          <Text style={[styles.footerText, { marginTop: 8, opacity: 0.85 }]}>
            Official receipt generated by {appName || 'fortuderatelecom'}
          </Text>
        </View>
      </Page>
    </Document>
  );
}

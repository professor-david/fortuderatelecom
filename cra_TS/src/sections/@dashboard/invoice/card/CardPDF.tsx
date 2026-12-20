/* eslint-disable jsx-a11y/alt-text */
import { Page, View, Text, Image, Document, StyleSheet, Font } from '@react-pdf/renderer';
// types
import { RechargeCardTransaction } from '../../../../services/user/rechargeCardHistory';
import { DataCardTransaction } from '../../../../services/user/dataCardHistory';
import { formatPinGroups, formatCardDate, formatCardAmount, buildHowToLoad } from './CardDisplay';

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

const styles = StyleSheet.create({
  page: {
    paddingTop: 6,
    paddingBottom: 6,
    paddingLeft: 8,
    paddingRight: 8,
    fontFamily: 'NotoSans',
    backgroundColor: '#ffffff',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  // 3 cards per row
  card: {
    width: '32%',
    marginRight: '1.3%',
    marginBottom: 3,
    paddingHorizontal: 3,
    paddingTop: 2,
    paddingBottom: 2,
    borderWidth: 0.8,
    borderColor: '#222222',
    borderStyle: 'dashed',
  },
  name: {
    fontSize: 5.5,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: '#111111',
    textAlign: 'center',
    marginBottom: 1,
  },
  bodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  leftCol: {
    flexGrow: 1,
    flexShrink: 1,
    paddingRight: 2,
  },
  rightCol: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  networkLogo: {
    width: 22,
    height: 13,
    objectFit: 'contain',
    marginBottom: 0,
  },
  amount: {
    fontSize: 6.5,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: '#111111',
    textAlign: 'right',
  },
  pin: {
    fontSize: 6.5,
    fontFamily: 'NotoSans',
    fontWeight: 700,
    color: '#111111',
    marginBottom: 0,
  },
  meta: {
    fontSize: 5,
    fontFamily: 'NotoSans',
    color: '#222222',
    marginBottom: 0,
  },
  footer: {
    fontSize: 4.5,
    fontFamily: 'NotoSans',
    color: '#333333',
    marginTop: 0,
  },
});

type CardData = {
  pin: string;
  serial: string;
};

type Props = {
  cards: CardData[];
  transaction: RechargeCardTransaction | DataCardTransaction;
  transactionType: 'rechargecard' | 'datacard';
  appName: string;
  getNetworkLogo: (network: string) => string;
};

export default function CardPDF({
  cards,
  transaction,
  transactionType,
  appName,
  getNetworkLogo,
}: Props) {
  const getAbsoluteLogoPath = (network: string): string => {
    const logoPath = getNetworkLogo(network);
    if (logoPath.startsWith('http')) return logoPath;
    if (typeof window !== 'undefined' && window.location) {
      return `${window.location.origin}${logoPath}`;
    }
    return logoPath;
  };

  const qty = Number(transaction.quantity) || 1;
  const totalAmount =
    typeof transaction.amount === 'string'
      ? parseFloat(String(transaction.amount).replace(/[^\d.]/g, ''))
      : Number(transaction.amount);
  const unitAmount = qty > 1 ? totalAmount / qty : totalAmount;

  const loadPin =
    transactionType === 'rechargecard'
      ? (transaction as RechargeCardTransaction).load_pin
      : (transaction as DataCardTransaction).load_pin;

  // 3 cols × ~12 rows
  const cardsPerPage = 36;
  const pages: CardData[][] = [];
  for (let i = 0; i < cards.length; i += cardsPerPage) {
    pages.push(cards.slice(i, i + cardsPerPage));
  }

  return (
    <Document>
      {pages.map((pageCards, pageIndex) => (
        <Page key={pageIndex} size="A4" style={styles.page}>
          <View style={styles.grid}>
            {pageCards.map((card, cardIndex) => {
              const howToLoad = buildHowToLoad(loadPin, card.pin);
              return (
                <View key={cardIndex} style={styles.card} wrap={false}>
                  <Text style={styles.name}>{transaction.card_name || appName}</Text>

                  <View style={styles.bodyRow}>
                    <View style={styles.leftCol}>
                      {card.pin ? (
                        <Text style={styles.pin}>PIN: {formatPinGroups(card.pin)}</Text>
                      ) : null}
                      {card.serial ? <Text style={styles.meta}>S/N: {card.serial}</Text> : null}
                      <Text style={styles.meta}>Date: {formatCardDate(transaction.plan_date)}</Text>
                      {howToLoad ? <Text style={styles.footer}>{howToLoad}</Text> : null}
                    </View>

                    <View style={styles.rightCol}>
                      <Image
                        src={getAbsoluteLogoPath(transaction.network)}
                        style={styles.networkLogo}
                        cache={false}
                      />
                      <Text style={styles.amount}>{formatCardAmount(unitAmount)}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </Page>
      ))}
    </Document>
  );
}

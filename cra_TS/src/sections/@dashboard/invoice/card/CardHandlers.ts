// Helper functions for card preview and download

export const createCardPreview = (
  printRef: React.RefObject<HTMLDivElement>,
  appName: string,
  title: string
) => {
  if (printRef.current) {
    const cardElements = printRef.current.querySelectorAll('[data-card-print]');
    if (cardElements.length > 0) {
      const cardContent = Array.from(cardElements).map((el) => el.outerHTML).join('');
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${title} - ${appName}</title>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  margin: 20px;
                  background: white;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  min-height: 100vh;
                }
                @media print {
                  body {
                    margin: 0;
                  }
                }
              </style>
            </head>
            <body>
              ${cardContent}
            </body>
          </html>
        `);
        printWindow.document.close();
        setTimeout(() => printWindow.print(), 250);
      }
    }
  }
};

export const createCardDownload = (
  printRef: React.RefObject<HTMLDivElement>,
  appName: string,
  title: string
) => {
  if (printRef.current) {
    const cardElements = printRef.current.querySelectorAll('[data-card-print]');
    if (cardElements.length > 0) {
      const cardContent = Array.from(cardElements).map((el) => el.outerHTML).join('');
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${title} - ${appName}</title>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  margin: 20px;
                  background: white;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  min-height: 100vh;
                }
                @media print {
                  body {
                    margin: 0;
                  }
                }
              </style>
            </head>
            <body>
              ${cardContent}
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    }
  }
};


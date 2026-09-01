const fs = require('fs');
const logoBase64 = 'data:image/png;base64,' + fs.readFileSync('assets/tharani-logo.png').toString('base64');
const sigBase64 = 'data:image/png;base64,' + fs.readFileSync('assets/tharani-signature.png').toString('base64');

const generateFileContent = (isShare) => `
import * as Print from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';
import { Bill } from '../redux/billSlice';

export const ${isShare ? 'shareBill' : 'printBill'} = async (bill: Bill) => {
    const logoBase64 = '${logoBase64}';
    const sigBase64 = '${sigBase64}';

    const htmlContent = \`
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&display=swap');
        
        body {
            font-family: 'Montserrat', sans-serif;
            margin: 0;
            padding: 25px;
            color: #001C3F;
            background: #fff;
        }

        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 25px;
        }

        .header-left {
            display: flex;
            align-items: center;
            gap: 20px;
        }

        .logo {
            width: 120px;
            object-fit: contain;
        }

        .company-info h1 {
            margin: 0 0 5px 0;
            font-size: 28px;
            color: #001C3F;
            font-weight: 800;
        }

        .company-info p {
            margin: 2px 0;
            font-size: 11px;
            font-weight: 600;
        }

        .header-right {
            text-align: right;
        }

        .header-right .invoice-title {
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 1px;
            color: #6C7A89;
            margin: 0 0 5px 0;
        }

        .header-right .invoice-no {
            font-size: 24px;
            font-weight: 800;
            color: #D38E22;
            margin: 0 0 5px 0;
        }

        .header-right .invoice-date {
            font-size: 11px;
            font-weight: 700;
        }

        .section-title {
            font-size: 11px;
            font-weight: 800;
            color: #D38E22;
            margin: 0 0 10px 0;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .billed-to {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 15px;
        }

        .customer-info {
            width: 70%;
        }

        .customer-info p {
            margin: 4px 0;
            font-size: 12px;
            font-weight: 600;
            line-height: 1.4;
        }

        .badge {
            background-color: #F0F4F8;
            border: 1px solid #D5E1ED;
            padding: 4px 10px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 800;
            color: #001C3F;
        }

        .trip-details {
            margin-bottom: 15px;
        }

        .trip-row {
            margin-bottom: 8px;
        }
        
        .trip-label {
            font-size: 10px;
            color: #6C7A89;
            margin: 0 0 2px 0;
        }

        .trip-value {
            font-size: 12px;
            font-weight: 700;
            margin: 0;
        }
        .trip-time {
            color: #6C7A89;
            font-weight: 600;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 25px;
        }

        th {
            background-color: #F0F4F8;
            padding: 10px;
            text-align: left;
            font-size: 10px;
            font-weight: 800;
            color: #001C3F;
            border-bottom: 1px solid #D5E1ED;
        }

        th.right {
            text-align: right;
        }

        td {
            padding: 10px 10px;
            border-bottom: 1px solid #E5E7EB;
            font-size: 11px;
        }

        td.desc {
            font-weight: 800;
            width: 25%;
        }

        td.details {
            font-weight: 500;
            line-height: 1.4;
            color: #1A252F;
        }

        td.amount {
            font-weight: 800;
            text-align: right;
            width: 20%;
        }

        .subtotal-row td {
            padding: 8px 10px;
            font-size: 11px;
            font-weight: 800;
        }

        .total-row {
            background-color: #FFF9F0;
            border-bottom: none;
        }

        .total-row td {
            padding: 10px 10px;
            color: #B45F06;
        }
        
        .total-label {
            text-align: right;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 1px;
        }

        .total-value {
            text-align: right;
            font-size: 16px;
            font-weight: 800;
        }

        .footer {
            margin-top: 15px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            padding-top: 15px;
        }

        .footer-text {
            width: 60%;
            font-size: 9px;
            line-height: 1.4;
            font-weight: 600;
            color: #1A252F;
        }

        .signature {
            width: 120px;
        }
        .signature img {
            width: 100%;
            object-fit: contain;
        }
    </style>
</head>
<body>

    <div class="header">
        <div class="header-left">
            <img src="\${logoBase64}" class="logo" />
            <div class="company-info">
                <h1>Tharani Cabs</h1>
                <p>5/49 Pillaiyar Kovil Street, Gangampalayam</p>
                <p>Phone: 6374152636 | Email: Tharanicabs29@gmail.com</p>
                <p>GSTIN: 33HFRPD6541G1Z8</p>
            </div>
        </div>
        <div class="header-right">
            <p class="invoice-title">INVOICE</p>
            <p class="invoice-no">\${bill.id}</p>
            <p class="invoice-date">Date: \${bill.date}</p>
        </div>
    </div>

    <p class="section-title">BILLED TO</p>
    <div class="billed-to">
        <div class="customer-info">
            <p>\${bill.customerName}</p>
            \${bill.customerAddress ? \`<p>\${bill.customerAddress}</p>\` : ''}
            \${bill.customerGstin ? \`<p>GSTIN \${bill.customerGstin}</p>\` : ''}
            <p>Phone: \${bill.customerPhone || 'N/A'}</p>
        </div>
        \${bill.customerType ? \`<div class="badge">\${bill.customerType}</div>\` : ''}
    </div>

    <p class="section-title">TRIP</p>
    <div class="trip-details">
        <div class="trip-row">
            <p class="trip-label">Pickup</p>
            <p class="trip-value">\${bill.pickupLocation || 'N/A'} <span class="trip-time">(\${bill.pickupTime || 'N/A'})</span></p>
        </div>
        <div class="trip-row">
            <p class="trip-label">Drop</p>
            <p class="trip-value">\${bill.dropLocation || 'N/A'} <span class="trip-time">(\${bill.dropTime || 'N/A'})</span></p>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>DESCRIPTION</th>
                <th>DETAILS</th>
                <th class="right">AMOUNT (₹)</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="desc">Cab Fare</td>
                <td class="details">\${bill.vehicleModel || 'Vehicle'} - \${bill.totalKm || 0} km × ₹\${bill.ratePerKm || 0}/km - Total Hours: \${bill.totalHours || 0} hrs</td>
                <td class="amount">₹\${(bill.cabFare || 0).toFixed(2)}</td>
            </tr>
            <tr>
                <td class="desc">Driver / Vehicle</td>
                <td class="details">Driver: \${bill.driverName || 'N/A'} - Vehicle: \${bill.driverVehicleNumber || 'N/A'} - Trip Date: \${bill.tripDate} - Time: \${bill.pickupTime || 'N/A'} - \${bill.dropTime || 'N/A'}</td>
                <td class="amount">—</td>
            </tr>
            \${(bill.driverBata || 0) > 0 ? \`
            <tr>
                <td class="desc">Driver Bata</td>
                <td class="details">Allowance</td>
                <td class="amount">₹\${bill.driverBata.toFixed(2)}</td>
            </tr>\` : ''}
            \${(bill.tollAndParking || 0) > 0 ? \`
            <tr>
                <td class="desc">Toll & Parking</td>
                <td class="details">As applicable</td>
                <td class="amount">₹\${bill.tollAndParking.toFixed(2)}</td>
            </tr>\` : ''}
            \${(bill.extraHoursAmount || 0) > 0 ? \`
            <tr>
                <td class="desc">Extra Hours</td>
                <td class="details">\${bill.extraHours || 0} hrs</td>
                <td class="amount">₹\${bill.extraHoursAmount.toFixed(2)}</td>
            </tr>\` : ''}

            <tr class="subtotal-row">
                <td colspan="2" style="text-align: right">Subtotal</td>
                <td class="amount">₹\${(bill.grandTotal || 0).toFixed(2)}</td>
            </tr>
            \${(bill.advancePayment || 0) > 0 ? \`
            <tr class="subtotal-row">
                <td colspan="2" style="text-align: right">Advance Paid</td>
                <td class="amount">-₹\${bill.advancePayment.toFixed(2)}</td>
            </tr>\` : ''}
            <tr class="total-row">
                <td colspan="2" class="total-label">\${(bill.advancePayment || 0) > 0 ? 'BALANCE PAYABLE' : 'TOTAL PAYABLE'}</td>
                <td class="total-value">₹\${(bill.pendingAmount ?? Math.max(0, bill.grandTotal - (bill.advancePayment || 0))).toFixed(2)}</td>
            </tr>
        </tbody>
    </table>

    <div class="footer">
        <div class="footer-text">
            Thank you for choosing Tharani Cabs. Fare is inclusive of driver bata, toll and parking as listed above. For any billing queries, reach us at Tharanicabs29@gmail.com or 6374152636.
        </div>
        <div class="signature">
            <img src="\${sigBase64}" />
        </div>
    </div>

</body>
</html>
    \`;

    try {
        const { uri } = await Print.printToFileAsync({ html: htmlContent });
        ${isShare ? `
        if (Platform.OS === "android") {
            await shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share Invoice' });
        } else {
            await shareAsync(uri);
        }` : `
        await Print.printAsync({ uri });`}
    } catch (error) {
        console.error("Error generating PDF:", error);
    }
};
`;

fs.writeFileSync('utils/printBill.ts', generateFileContent(false));
fs.writeFileSync('utils/shareBill.ts', generateFileContent(true));

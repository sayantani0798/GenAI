from io import BytesIO
from decimal import Decimal
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import (
    getSampleStyleSheet,
    ParagraphStyle
)

from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle
)

from app.config import settings

from app.models.invoice import Invoice

from app.helpers.amount_in_words import (
    amount_in_words
)


class PDFService:

    @staticmethod
    def money(amount):

        return f"{Decimal(str(amount)):,.2f}"

    def generate_invoice(self, invoice: Invoice):

        buffer = BytesIO()

        document = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=30,
            leftMargin=30,
            topMargin=35,
            bottomMargin=40
        )

        styles = getSampleStyleSheet()

        navy = colors.HexColor("#16365C")
        light_blue = colors.HexColor("#EDF2F8")

        styles.add(
            ParagraphStyle(
                name="InvoiceTitle",
                fontSize=24,
                leading=29,
                textColor=navy,
                spaceAfter=12
            )
        )

        styles.add(
            ParagraphStyle(
                name="InvoiceSmall",
                fontSize=9,
                leading=13
            )
        )

        styles.add(
            ParagraphStyle(
                name="InvoiceCell",
                fontSize=8,
                leading=11,
                splitLongWords=True
            )
        )

        elements = []

        def paragraph(value, style="InvoiceSmall"):

            text = escape(str(value or ""))

            return Paragraph(
                text.replace("\n", "<br/>"),
                styles[style]
            )

        # Invoice heading

        elements.append(
            Paragraph(
                "INVOICE",
                styles["InvoiceTitle"]
            )
        )

        elements.append(
            paragraph(
                settings.SUPPLIER_NAME,
                "Heading2"
            )
        )

        elements.append(
            paragraph(settings.SUPPLIER_ADDRESS)
        )

        elements.append(
            paragraph(
                "GSTIN: " +
                (settings.SUPPLIER_GSTIN or "Not configured")
            )
        )

        if settings.SUPPLIER_PHONE:

            elements.append(
                paragraph(
                    f"Phone: {settings.SUPPLIER_PHONE}"
                )
            )

        if settings.SUPPLIER_EMAIL:

            elements.append(
                paragraph(
                    f"Email: {settings.SUPPLIER_EMAIL}"
                )
            )

        elements.append(Spacer(1, 15))

        # Customer and invoice details

        customer = invoice.customer

        customer_details = [
            "<b>BILL TO</b>",
            escape(customer.customer_name),
            escape(customer.address or ""),
            "GSTIN: " + escape(
                customer.gstin or "Not registered"
            ),
            "State Code: " + escape(
                customer.state_code
            )
        ]

        invoice_details = [
            "<b>INVOICE DETAILS</b>",
            "Invoice No: " + escape(
                invoice.invoice_number
            ),
            "Date: " + invoice.invoice_date.strftime(
                "%d-%m-%Y"
            ) + " (UTC)",
            "Place of Supply: " + escape(
                invoice.place_of_supply_state_code
            ),
            "Payment Status: " + escape(
                invoice.payment_status
            )
        ]

        details_table = Table(
            [[
                Paragraph(
                    "<br/>".join(customer_details),
                    styles["InvoiceSmall"]
                ),
                Paragraph(
                    "<br/>".join(invoice_details),
                    styles["InvoiceSmall"]
                )
            ]],
            colWidths=[
                document.width / 2,
                document.width / 2
            ]
        )

        details_table.setStyle(
            TableStyle([
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("BACKGROUND", (0, 0), (-1, -1), light_blue),
                ("TOPPADDING", (0, 0), (-1, -1), 10),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10)
            ])
        )

        elements.append(details_table)
        elements.append(Spacer(1, 20))

        # Invoice items

        item_data = [[
            "No.",
            "Product",
            "HSN",
            "Qty",
            "Rate",
            "GST %",
            "Taxable",
            "Total"
        ]]

        for index, item in enumerate(
            invoice.items,
            start=1
        ):

            item_data.append([
                str(index),

                paragraph(
                    item.product_name,
                    "InvoiceCell"
                ),

                item.hsn_code or "-",

                str(item.quantity),

                paragraph(
                    self.money(item.unit_price),
                    "InvoiceCell"
                ),

                f"{item.gst_percentage:.2f}%",

                paragraph(
                    self.money(item.taxable_amount),
                    "InvoiceCell"
                ),

                paragraph(
                    self.money(item.line_total),
                    "InvoiceCell"
                )
            ])

        column_widths = [
            25, 115, 45, 30,
            75, 45, 85, 85
        ]

        scale = document.width / sum(column_widths)

        items_table = Table(
            item_data,
            colWidths=[
                width * scale
                for width in column_widths
            ],
            repeatRows=1
        )

        items_table.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), navy),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("ALIGN", (2, 1), (-1, -1), "RIGHT"),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [
                    colors.white,
                    light_blue
                ]),
                ("LINEBELOW", (0, 0), (-1, 0), 1, navy),
                ("LINEBELOW", (0, -1), (-1, -1), 1, navy)
            ])
        )

        elements.append(items_table)
        elements.append(Spacer(1, 20))

        # Invoice totals

        totals_data = [
            [
                "Taxable Amount",
                self.money(invoice.taxable_amount)
            ],
            [
                "CGST",
                self.money(invoice.cgst_amount)
            ],
            [
                "SGST",
                self.money(invoice.sgst_amount)
            ],
            [
                "IGST",
                self.money(invoice.igst_amount)
            ],
            [
                "Total GST",
                self.money(invoice.total_gst)
            ],
            [
                "Grand Total (INR)",
                self.money(invoice.grand_total)
            ]
        ]

        totals_table = Table(
            totals_data,
            colWidths=[170, 160],
            hAlign="RIGHT"
        )

        totals_table.setStyle(
            TableStyle([
                ("ALIGN", (1, 0), (1, -1), "RIGHT"),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                ("BACKGROUND", (0, -1), (-1, -1), navy),
                ("TEXTCOLOR", (0, -1), (-1, -1), colors.white),
                ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold")
            ])
        )

        elements.append(totals_table)
        elements.append(Spacer(1, 15))

        # Amount in words

        elements.append(
            Paragraph(
                "<b>Amount in Words:</b>",
                styles["InvoiceSmall"]
            )
        )

        elements.append(
            paragraph(
                amount_in_words(invoice.grand_total)
            )
        )

        elements.append(Spacer(1, 25))

        # Signature area

        signature_table = Table(
            [[
                "",
                "For " + settings.SUPPLIER_NAME
            ], [
                "",
                "Authorized Signatory"
            ]],
            colWidths=[
                document.width / 2,
                document.width / 2
            ]
        )

        signature_table.setStyle(
            TableStyle([
                ("ALIGN", (1, 0), (1, -1), "RIGHT"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 35)
            ])
        )

        elements.append(signature_table)
        elements.append(Spacer(1, 20))

        elements.append(
            Paragraph(
                "Thank you for your business!",
                styles["Normal"]
            )
        )

        # Footer on every page

        def footer(canvas, doc):

            canvas.saveState()

            canvas.setFont("Helvetica", 8)
            canvas.setFillColor(colors.grey)

            canvas.drawString(
                30,
                20,
                "Development Invoice - Not a statutory tax invoice"
            )

            canvas.drawRightString(
                A4[0] - 30,
                20,
                f"Page {doc.page}"
            )

            canvas.restoreState()

        document.build(
            elements,
            onFirstPage=footer,
            onLaterPages=footer
        )

        buffer.seek(0)

        return buffer
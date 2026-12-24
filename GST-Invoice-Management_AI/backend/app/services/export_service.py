import csv

from io import BytesIO, StringIO

from openpyxl import Workbook

from openpyxl.styles import (
    Font,
    PatternFill,
    Alignment,
    Border,
    Side
)

from app.schemas.report import SalesReportResponse


class ExportService:

    @staticmethod
    def get_report_rows(report: SalesReportResponse):

        return [
            ("From Date", report.from_date.isoformat()),
            ("To Date", report.to_date.isoformat()),
            ("Total Invoices", report.total_invoices),
            ("Taxable Amount", report.taxable_amount),
            ("CGST", report.cgst_amount),
            ("SGST", report.sgst_amount),
            ("IGST", report.igst_amount),
            ("Total GST", report.total_gst),
            ("Total Sales", report.total_sales),
            ("Paid Invoice Value", report.paid_amount),
            ("Pending Invoice Value", report.pending_amount),
            (
                "Partially Paid Invoice Value",
                report.partially_paid_amount
            )
        ]

    @staticmethod
    def export_sales_excel(
        report: SalesReportResponse
    ) -> BytesIO:

        workbook = Workbook()

        worksheet = workbook.active

        worksheet.title = "Sales Report"

        worksheet.merge_cells("A1:B1")

        worksheet["A1"] = "GST INVOICE AI - SALES REPORT"

        worksheet["A1"].font = Font(
            bold=True,
            size=16,
            color="FFFFFF"
        )

        worksheet["A1"].fill = PatternFill(
            fill_type="solid",
            fgColor="16365C"
        )

        worksheet["A1"].alignment = Alignment(
            horizontal="center",
            vertical="center"
        )

        worksheet.row_dimensions[1].height = 35

        worksheet.append([])

        worksheet.append(["Description", "Value"])

        for cell in worksheet[3]:

            cell.font = Font(
                bold=True,
                color="FFFFFF"
            )

            cell.fill = PatternFill(
                fill_type="solid",
                fgColor="315780"
            )

        for label, value in ExportService.get_report_rows(report):

            worksheet.append([label, value])

        thin_border = Side(
            style="thin",
            color="DCE3EB"
        )

        for row in worksheet.iter_rows(
            min_row=4,
            max_row=worksheet.max_row,
            min_col=1,
            max_col=2
        ):

            for cell in row:

                cell.border = Border(
                    bottom=thin_border
                )

                cell.alignment = Alignment(
                    vertical="center"
                )

            if row[0].row % 2 == 0:

                for cell in row:

                    cell.fill = PatternFill(
                        fill_type="solid",
                        fgColor="F1F5F9"
                    )

        # Format monetary values.

        for row_number in range(
            7,
            worksheet.max_row + 1
        ):

            worksheet.cell(
                row=row_number,
                column=2
            ).number_format = '"₹"#,##0.00'

        worksheet.column_dimensions["A"].width = 35
        worksheet.column_dimensions["B"].width = 25

        worksheet.freeze_panes = "A4"

        output = BytesIO()

        workbook.save(output)

        output.seek(0)

        workbook.close()

        return output

    @staticmethod
    def export_sales_csv(
        report: SalesReportResponse
    ) -> BytesIO:

        output = StringIO(newline="")

        writer = csv.writer(output)

        writer.writerow(["Description", "Value"])

        writer.writerows(
            ExportService.get_report_rows(report)
        )

        return BytesIO(
            output.getvalue().encode("utf-8-sig")
        )
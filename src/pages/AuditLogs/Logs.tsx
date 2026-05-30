import { useRef, useState } from "react";
import { useGetAdminLogs } from "../../hooks/User/User"
import CommonTable from "../../comman/DataTable";
import { AdminLogsColumn } from "../../constant/Table";
import { useTranslation } from "react-i18next";
import { Col, Form, Row } from "react-bootstrap";

export const Logs = () => {
    const { t } = useTranslation();
    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(10)
    const today = new Date();
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);

    const formatDate = (date: Date) =>
        date.toISOString().split("T")[0];

    const [fromDate, setFromDate] =
        useState(formatDate(sevenDaysAgo));

    const [toDate, setToDate] =
        useState(formatDate(today));
    const { data: logsList, isLoading } = useGetAdminLogs(page, limit, search, fromDate, toDate, status);
    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (newLimit: number, newPage: number) => {
        setLimit(newLimit);
        setPage(newPage);
    };
    const [showTooltipId, setShowTooltipId] = useState<any>(null);
    const [showResultDocumentTool, setShowResultDocumenTool] = useState<any>(null);
    const handleEyeClick = (event: any, row: any, index: number) => {
        event.preventDefault();
        event.stopPropagation();

        // Toggle popup for this row
        setShowTooltipId(index);
    };
    const handleResultEyeClick = (row: any) => {
        window.open(row?.resultDocument?.url, '_blank')
    }
    return (
        <>
        <div className="common_card pb-0">
            <Row className="mb-3 g-2">

                {/* From Date */}
                <Col md={3} lg={3} xl={2}>
                    <Form.Group>
                        <Form.Label>From Date</Form.Label>
                        <Form.Control
                            type="date"
                            value={fromDate}
                            onChange={(e) => {
                                setFromDate(e.target.value);
                                setPage(1);
                            }}
                        />
                    </Form.Group>
                </Col>

                {/* To Date */}
                <Col md={3} lg={3} xl={2}>
                    <Form.Group>
                        <Form.Label>To Date</Form.Label>
                        <Form.Control
                            type="date"
                            value={toDate}
                            max={formatDate(today)}
                            onChange={(e) => {
                                setToDate(e.target.value);
                                setPage(1);
                            }}
                        />
                    </Form.Group>
                </Col>

                {/* Search */}
                <Col md={4} lg={3} xl={3}>
                    <Form.Group>
                        <Form.Label>Search</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Search nurse..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </Form.Group>
                </Col>

                {/* Status Dropdown */}
                <Col md={2} lg={3} xl={2}>
                    <Form.Group>
                        <Form.Label>Status</Form.Label>
                        <Form.Select
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All</option>
                            <option value="COMPLETE">Completed</option>
                            <option value="DRAFT">Draft</option>
                        </Form.Select>
                    </Form.Group>
                </Col>

            </Row>
            <CommonTable
                data={logsList?.data?.responseObject?.data}
                columns={AdminLogsColumn(
                    t,
                    showTooltipId,
                    handleEyeClick,
                    handleResultEyeClick,
                    setShowTooltipId
                )}
                loading={isLoading}
                totalRows={logsList?.data?.responseObject?.pagination?.total}
                onChangePage={handlePageChange}
                onChangeRowsPerPage={handleRowsPerPageChange}
            />
        </div>
        </>
    )
}
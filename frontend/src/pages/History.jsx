
import React, { useContext, useEffect, useState } from 'react';
import { HistoryContext } from '../contexts/HistoryContext'
import { useNavigate } from 'react-router-dom';
import "../styles/history.css";
import {
    Box,
    Container,
    Card,
    CardContent,
    Typography,
    IconButton,
    Stack,
    Chip,
    Tooltip
} from "@mui/material";

import HomeIcon from "@mui/icons-material/Home";
import VideoCameraFrontIcon from "@mui/icons-material/VideoCameraFront";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import HistoryIcon from "@mui/icons-material/History";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

const History = () => {
    
    const { getHistoryOfUser } = useContext(HistoryContext);

    const [meetings, setMeetings] = useState([])


    const navigate = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const history = await getHistoryOfUser();
                setMeetings(history);
                console.log(meetings)
                console.log(history);
            } catch {
                // IMPLEMENT SNACKBAR
            }
        }

        fetchHistory();
    }, [])

    let formatDate = (dateString) => {

        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0")
        const year = date.getFullYear();

        return `${day}/${month}/${year}`

    }

    const copyMeetingCode = (code) => {
        navigator.clipboard.writeText(code);
    };
console.log("Meetings:", meetings);
console.log("Is Array:", Array.isArray(meetings));
    return (
        <Box className="historyPage">

            {/* Header */}
            <Container maxWidth="lg">

                <Box className="historyHeader">

                    <Box className="historyHeaderLeft">

                        <IconButton
                            className="homeButton"
                            onClick={() => navigate("/home")}
                        >
                            <HomeIcon />
                        </IconButton>

                        <Box>
                            <Typography className="historyTitle">
                                Meeting History
                            </Typography>

                            <Typography className="historySubtitle">
                                Keep track of your previous meetings
                            </Typography>
                        </Box>

                    </Box>
                  
                    <Chip
                        icon={<HistoryIcon />}
                        label={  Array.isArray(meetings) && meetings.length > 0?`${meetings.length} Meetings`:null}
                        className="meetingCount"
                    />

                </Box>


                {/* Meeting History List */}
                <Box className="historyContent">

                    {meetings.length !== 0 ? (

                        <Box className="meetingGrid">

                            {meetings.map((e, i) => (

                                <Card
                                    key={e._id || i}
                                    className="meetingCard"
                                    elevation={0}
                                >

                                    <CardContent className="meetingCardContent">

                                        {/* Card Header */}
                                        <Stack
                                            direction="row"
                                            alignItems="center"
                                            justifyContent="space-between"
                                        >

                                            <Box className="meetingIcon">
                                                <VideoCameraFrontIcon />
                                            </Box>

                                            <Chip
                                                label="Completed"
                                                size="small"
                                                className="meetingStatus"
                                            />

                                        </Stack>


                                        {/* Meeting Information */}
                                        <Box className="meetingInfo">

                                            <Typography className="meetingLabel">
                                                MEETING CODE
                                            </Typography>

                                            <Box className="meetingCodeRow">

                                                <Typography className="meetingCode">
                                                    {e.meetingCode}
                                                </Typography>

                                                <Tooltip title="Copy meeting code">
                                                    <IconButton
                                                        className="copyButton"
                                                        onClick={() => copyMeetingCode(e.meetingCode)}
                                                        size="small"
                                                    >
                                                        <ContentCopyIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>

                                            </Box>

                                        </Box>


                                        {/* Date Information */}
                                        <Box className="meetingDate">

                                            <CalendarMonthIcon />

                                            <Box>
                                                <Typography className="dateLabel">
                                                    Meeting Date
                                                </Typography>

                                                <Typography className="dateValue">
                                                    {formatDate(e.date)}
                                                </Typography>
                                            </Box>

                                        </Box>

                                    </CardContent>

                                </Card>

                            ))}

                        </Box>

                    ) : (

                        /* Empty State */
                        <Box className="emptyHistory">

                            <Box className="emptyHistoryIcon">
                                <HistoryIcon />
                            </Box>

                            <Typography className="emptyHistoryTitle">
                                No Meeting History Yet
                            </Typography>

                            <Typography className="emptyHistoryText">
                                Your previous meetings will appear here.
                                Start a video meeting to build your history.
                            </Typography>

                        </Box>

                    )}

                </Box>

            </Container>

        </Box>
    );
};

export default History;


import React, { useContext, useState } from 'react'
import withAuth from '../utils/WithAuth'
import { useNavigate } from 'react-router-dom'
import "../App.css";
import { Button, IconButton, TextField } from '@mui/material';
import RestoreIcon from '@mui/icons-material/Restore';
import { HistoryContext } from '../contexts/HistoryContext';
import "../styles/home.css";


function HomeComponent() {

  let navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");


    const {addToUserHistory} = useContext(HistoryContext);
    let handleJoinVideoCall = async () => {
        await addToUserHistory(meetingCode)
        navigate(`/${meetingCode}`)
    }
  

    return (
    //     <div className='homeContainer'>

    //         <div className="navBar">

    //             <div style={{ display: "flex", alignItems: "center" }}>

    //                 <h2>VTalkZy</h2>
    //             </div>

    //             <div style={{ display: "flex", alignItems: "center" }}>
    //                 <IconButton onClick={
    //                     () => {
    //                         navigate("/history")
    //                     }
    //                 }>
    //                     <RestoreIcon />
    //                 </IconButton>
    //                 <p>History</p>

    //                 <Button onClick={() => {
    //                     localStorage.removeItem("token")
    //                     navigate("/auth")
    //                 }}>
    //                     Logout
    //                 </Button>
    //             </div>


    //         </div>


    //         <div className="meetContainer">
    //             <div className="leftPanel">
    //                 <div>
    //                     <h2>Providing Quality Video Call Just Like Quality Education</h2>

    //                     <div style={{ display: 'flex', gap: "10px" }}>

    //                         <TextField onChange={e => setMeetingCode(e.target.value)} id="outlined-basic" label="Meeting Code" variant="outlined" />
    //                         <Button onClick={handleJoinVideoCall} variant='contained'>Join</Button>

    //                     </div>
    //                 </div>
    //             </div>
    //             <div className='rightPanel'>
    //                 <img srcSet='/logo3.png' alt="" />
    //             </div>
    //         </div>
    //     </div>
    // )


<div className="homeContainer">

    {/* Navigation Bar */}
    <div className="navBar">

        <div className="brandSection">
            <h2>VTalkZy</h2>
            <span className="brandDot"></span>
        </div>

        <div className="navActions">

            <div
                className="historyNav"
                onClick={() => navigate("/history")}
            >
                <IconButton className="historyIcon">
                    <RestoreIcon />
                </IconButton>
                <span>History</span>
            </div>

            <Button
                className="logoutButton"
                onClick={() => {
                    localStorage.removeItem("token");
                    navigate("/auth");
                }}
            >
                Logout
            </Button>

        </div>

    </div>


    {/* Main Meeting Section */}
    <div className="meetContainer">

        {/* Left Panel */}
        <div className="leftPanel">

            <div className="welcomeTag">
                <span className="onlineDot"></span>
                CONNECT. COMMUNICATE. COLLABORATE.
            </div>

            <div className="heroContent">

                <h1>
                    Experience Video
                    <span> Meetings </span>
                    Without Limits.
                </h1>

                <p className="heroDescription">
                    Connect with your friends, colleagues and teams
                    through seamless video conversations.
                    Start a meeting or join an existing one instantly.
                </p>

            </div>


            {/* Meeting Code Section */}
            <div className="joinMeetingBox">

                <h3>Join a Meeting</h3>

                <p>Enter your meeting code to connect with others.</p>

                <div className="meetingInputGroup">

                    <TextField
                        onChange={e => setMeetingCode(e.target.value)}
                        id="outlined-basic"
                        label="Meeting Code"
                        variant="outlined"
                        fullWidth
                        className="meetingCodeInput"
                    />

                    <Button
                        onClick={handleJoinVideoCall}
                        variant="contained"
                        className="joinButton"
                    >
                        Join Meeting
                    </Button>

                </div>

            </div>

        </div>


        {/* Right Panel */}
        <div className="rightPanel">

            <div className="illustrationGlow"></div>

            <div className="illustrationContainer">

                <img
                    src="/logo3.png"
                    alt="VTalkZy Video Conferencing"
                />

            </div>

            <div className="floatingText floatingTextOne">
                <span className="floatingIcon">✦</span>
                Seamless Communication
            </div>

            <div className="floatingText floatingTextTwo">
                <span className="floatingIcon">●</span>
                Stay Connected
            </div>

        </div>

    </div>

</div>
    )
}


export default withAuth(HomeComponent)
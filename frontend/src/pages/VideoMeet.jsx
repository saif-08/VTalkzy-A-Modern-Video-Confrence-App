import React, { useRef, useState, useEffect } from 'react';
import io from "socket.io-client";
import { Badge, IconButton, TextField } from '@mui/material';
import { Box, Typography } from "@mui/material";
import { Button } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff'
import CallEndIcon from '@mui/icons-material/CallEnd'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare'
import ChatIcon from '@mui/icons-material/Chat'
import styles from "../styles/VideoMeetComponent.module.css";

const server_url = "http://localhost:8000";

var connections = {};

const peerConfigConnections = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
}
function VideoMeet() {
    var socketRef = useRef();
    let socketIdRef = useRef();

    let localVideoref = useRef();

    let [videoAvailable, setVideoAvailable] = useState(true);

    let [audioAvailable, setAudioAvailable] = useState(true);

    let [video, setVideo] = useState([]);

    let [audio, setAudio] = useState();

    let [screen, setScreen] = useState();

    let [showModal, setModal] = useState(false);

    let [screenAvailable, setScreenAvailable] = useState();

    let [messages, setMessages] = useState([])

    let [message, setMessage] = useState("");

    let [newMessages, setNewMessages] = useState(0);

    let [askForUsername, setAskForUsername] = useState(true);

    let [username, setUsername] = useState("");

    const videoRef = useRef([])

    let [videos, setVideos] = useState([])
    let [mineMessage,setmineMessage]=useState(false);
    let [othersmessage,setothersmessage]=useState(false);

    useEffect(() => {
        console.log("HELLO")
        getPermissions();

    })

    const getPermissions = async () => {
        try {
            const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoPermission) {
                setVideoAvailable(true);
                console.log('Video permission granted');
            } else {
                setVideoAvailable(false);
                console.log('Video permission denied');
            }

            const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (audioPermission) {
                setAudioAvailable(true);
                console.log('Audio permission granted');
            } else {
                setAudioAvailable(false);
                console.log('Audio permission denied');
            }

            if (navigator.mediaDevices.getDisplayMedia) {
                setScreenAvailable(true);
            } else {
                setScreenAvailable(false);
            }

            if (videoAvailable || audioAvailable) {
                const userMediaStream = await navigator.mediaDevices.getUserMedia({ video: videoAvailable, audio: audioAvailable });
                if (userMediaStream) {
                    window.localStream = userMediaStream;
                    if (localVideoref.current) {
                        localVideoref.current.srcObject = userMediaStream;
                    }
                }
            }
        } catch (error) {
            console.log(error);
        }
    };


       useEffect(() => {
        if (video !== undefined && audio !== undefined) {
            getUserMedia();
            console.log("SET STATE HAS ", video, audio);

        }


    }, [video, audio])


    let getMedia = () => {
        setVideo(videoAvailable);
        setAudio(audioAvailable);
        connectToSocketServer();

    }


    let getUserMediaSuccess = (stream) => {
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        window.localStream = stream
        localVideoref.current.srcObject = stream

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            connections[id].addStream(window.localStream)

            connections[id].createOffer().then((description) => {
                console.log(description)
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setVideo(false);
            setAudio(false);

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            localVideoref.current.srcObject = window.localStream

            for (let id in connections) {
                connections[id].addStream(window.localStream)

                connections[id].createOffer().then((description) => {
                    connections[id].setLocalDescription(description)
                        .then(() => {
                            socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                        })
                        .catch(e => console.log(e))
                })
            }
        })
    }


    let getUserMedia = () => {
        if ((video && videoAvailable) || (audio && audioAvailable)) {
            navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
                .then(getUserMediaSuccess)
                .then((stream) => { })
                .catch((e) => console.log(e))
        } else {
            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { }
        }
    }

    //screen sharing feature functinality

        let getDislayMedia = () => {
        if (screen) {
            if (navigator.mediaDevices.getDisplayMedia) {
                navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
                    .then(getDislayMediaSuccess)
                    .then((stream) => { })
                    .catch((e) => console.log(e))
            }
        }
    }

    
    let getDislayMediaSuccess = (stream) => {
        console.log("HERE")
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        window.localStream = stream
        localVideoref.current.srcObject = stream

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            connections[id].addStream(window.localStream)

            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setScreen(false)

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            localVideoref.current.srcObject = window.localStream

            getUserMedia()

        })
    }

 


    let gotMessageFromServer = (fromId, message) => {
        var signal = JSON.parse(message)

        if (fromId !== socketIdRef.current) {
            if (signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }))
                            }).catch(e => console.log(e))
                        }).catch(e => console.log(e))
                    }
                }).catch(e => console.log(e))
            }

            if (signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e))
            }
        }
    }



    let connectToSocketServer = () => {
        
        socketRef.current = io.connect(server_url, { secure: false })

        socketRef.current.on('signal', gotMessageFromServer)

        socketRef.current.on('connect', () => {
            socketRef.current.emit('join-call', window.location.href)
            socketIdRef.current = socketRef.current.id

            socketRef.current.on('chat-message', addMessage)

            socketRef.current.on('user-left', (id) => {
                setVideos((videos) => videos.filter((video) => video.socketId !== id))
            })

            socketRef.current.on('user-joined', (id, clients) => {
                clients.forEach((socketListId) => {

                    connections[socketListId] = new RTCPeerConnection(peerConfigConnections)
                    // Wait for their ice candidate       
                    connections[socketListId].onicecandidate = function (event) {
                        if (event.candidate != null) {
                            socketRef.current.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }))
                        }
                    }

                    // Wait for their video stream
                    connections[socketListId].onaddstream = (event) => {
                        console.log("BEFORE:", videoRef.current);
                        console.log("FINDING ID: ", socketListId);

                        let videoExists = videoRef.current.find(video => video.socketId === socketListId);

                        if (videoExists) {
                            console.log("FOUND EXISTING");

                            // Update the stream of the existing video
                            setVideos(videos => {
                                const updatedVideos = videos.map(video =>
                                    video.socketId === socketListId ? { ...video, stream: event.stream } : video
                                );
                                videoRef.current = updatedVideos;
                                return updatedVideos;
                            });
                        } else {
                            // Create a new video
                            console.log("CREATING NEW");
                            let newVideo = {
                                socketId: socketListId,
                                stream: event.stream,
                                autoplay: true,
                                playsinline: true
                            };

                            setVideos(videos => {
                                const updatedVideos = [...videos, newVideo];
                                videoRef.current = updatedVideos;
                                return updatedVideos;
                            });
                        }
                    };


                    // Add the local video stream
                    if (window.localStream !== undefined && window.localStream !== null) {
                        connections[socketListId].addStream(window.localStream)
                    } else {
                        //blacksilence
                        let blackSilence = (...args) => new MediaStream([black(...args), silence()])
                        window.localStream = blackSilence()
                        connections[socketListId].addStream(window.localStream)
                    }
                })

                if (id === socketIdRef.current) {
                    for (let id2 in connections) {
                        if (id2 === socketIdRef.current) continue

                        try {
                            connections[id2].addStream(window.localStream)
                        } catch (e) { }

                        connections[id2].createOffer().then((description) => {
                            connections[id2].setLocalDescription(description)
                                .then(() => {
                                    socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
                                })
                                .catch(e => console.log(e))
                        })
                    }
                }
            })
        })
        
    }

    // for muted voice or no voice case
    let silence = () => {
        let ctx = new AudioContext()
        let oscillator = ctx.createOscillator()
        let dst = oscillator.connect(ctx.createMediaStreamDestination())
        oscillator.start()
        ctx.resume()
        return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false })
    }

    //for black screen in case of no stream
    let black = ({ width = 640, height = 480 } = {}) => {
        let canvas = Object.assign(document.createElement("canvas"), { width, height })
        canvas.getContext('2d').fillRect(0, 0, width, height)
        let stream = canvas.captureStream()
        return Object.assign(stream.getVideoTracks()[0], { enabled: false })
    }

    //handle audio or mute
      let handleAudio = () => {
        setAudio(!audio)
       
    }

    //handle video or cameraoff 
     let handleVideo = () => {
        setVideo(!video);
        // getUserMedia();
    }

    //handle screen sharing
     useEffect(() => {
        if (screen !== undefined) {
            getDislayMedia();
        }
    }, [screen])
    let handleScreen = () => {
        setScreen(!screen);
    }

    //handle call ending
      let handleEndCall = () => {
        try {
            let tracks = localVideoref.current.srcObject.getTracks()
            tracks.forEach(track => track.stop())
        } catch (e) { }
        window.location.href = "/"
    }

    //add message in chat window
        const addMessage = (data, sender, socketIdSender) => {
           
        setMessages((prevMessages) => [
            ...prevMessages,
            { sender: sender, data: data, isMine: socketIdSender === socketIdRef.current }
        ]);
        if (socketIdSender !== socketIdRef.current) {
            setNewMessages((prevNewMessages) => prevNewMessages + 1);
        }
         
         
        if(showModal){
            setNewMessages(0);
        }
       
    };


    //send mesage
    let sendMessage = () => {
        if(!message=="" && !username==""){
        socketRef.current.emit('chat-message', message, username)
        }
        setMessage("");

    }
    //handle chat screen and new message
    const handleChat=() => {
        setModal(!showModal)
         
            setNewMessages(0);
        

    }
    useEffect(()=>{
        if(showModal){
            setNewMessages(0);
        }
    },[newMessages]);

   

    let connect = () => {
        setAskForUsername(false);
        getMedia();
    }

    return (
        <div>

            {askForUsername === true ?
            

                // <div>


                //     <h2>Enter into Lobby </h2>
                //     <TextField id="outlined-basic" label="Username" value={username} onChange={e => setUsername(e.target.value)} variant="outlined" />
                //     <Button variant="contained" onClick={connect}>Connect</Button>


                //     <div>
                //         <video ref={localVideoref} autoPlay muted></video>
                //     </div>

                // </div>
                
<Box
    sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #080D1B 0%, #111B35 55%, #17102E 100%)",
        padding: 3,
        position: "relative",
        overflow: "hidden"
    }}
>
    {/* Background Glow */}
    <Box sx={{
        position: "absolute",
        width: "350px",
        height: "350px",
        background: "#0870F0",
        filter: "blur(150px)",
        opacity: 0.2,
        top: "5%",
        left: "10%",
        borderRadius: "50%"
    }} />

    <Box sx={{
        position: "absolute",
        width: "350px",
        height: "350px",
        background: "#7040F0",
        filter: "blur(150px)",
        opacity: 0.2,
        bottom: "5%",
        right: "10%",
        borderRadius: "50%"
    }} />

    {/* Lobby Card */}
    <Box sx={{
        width: "100%",
        maxWidth: "850px",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        gap: 4,
        padding: { xs: 3, md: 5 },
        borderRadius: "24px",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.12)",
        backdropFilter: "blur(20px)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
        position: "relative",
        zIndex: 1
    }}>

        {/* Left Section */}
        <Box sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 2
        }}>

            <Typography sx={{
                color: "#38BDF8",
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase"
            }}>
                VTalkZy Meeting Room
            </Typography>

            <Typography variant="h3" sx={{
                color: "#FFFFFF",
                fontWeight: 800,
                fontSize: { xs: "30px", md: "38px" },
                lineHeight: 1.2
            }}>
                Enter into <Box component="span" sx={{
                    background: "linear-gradient(90deg, #38BDF8, #8B5CF6)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent"
                }}>
                    Lobby.
                </Box>
            </Typography>

            <Typography sx={{
                color: "#A5B4CC",
                fontSize: "14px",
                lineHeight: 1.8,
                mb: 2
            }}>
                Connect with people, start conversations and
                experience seamless video communication.
            </Typography>

            <TextField
                id="outlined-basic"
                label="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                variant="outlined"
                fullWidth
                sx={{
                    "& .MuiOutlinedInput-root": {
                        color: "#FFFFFF",
                        borderRadius: "12px",
                        background: "rgba(255,255,255,0.04)",
                        "& fieldset": {
                            borderColor: "rgba(255,255,255,0.2)"
                        },
                        "&:hover fieldset": {
                            borderColor: "#38BDF8"
                        },
                        "&.Mui-focused fieldset": {
                            borderColor: "#7040F0"
                        }
                    },
                    "& .MuiInputLabel-root": {
                        color: "#94A3B8"
                    },
                    "& .MuiInputLabel-root.Mui-focused": {
                        color: "#38BDF8"
                    }
                }}
            />

            <Button
                variant="contained"
                onClick={connect}
                fullWidth
                sx={{
                    mt: 1,
                    py: 1.5,
                    borderRadius: "12px",
                    fontWeight: 700,
                    fontSize: "15px",
                    textTransform: "none",
                    background: "linear-gradient(90deg, #0870F0, #7040F0)",
                    boxShadow: "0 5px 20px rgba(8,112,240,0.3)",
                    "&:hover": {
                        background: "linear-gradient(90deg, #0060D9, #6030D9)",
                        transform: "translateY(-2px)",
                        boxShadow: "0 8px 25px rgba(112,64,240,0.4)"
                    },
                    transition: "all 0.3s ease"
                }}
            >
                Connect Now
            </Button>

        </Box>

        {/* Right Section - Video Preview */}
        <Box sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 2
        }}>

            <Typography sx={{
                color: "#E2E8F0",
                fontWeight: 600,
                fontSize: "15px"
            }}>
                Camera Preview
            </Typography>

            <Box sx={{
                width: "100%",
                aspectRatio: "4 / 3",
                borderRadius: "18px",
                overflow: "hidden",
                background: "linear-gradient(135deg, #17233D, #21183D)",
                border: "1px solid rgba(56,189,248,0.35)",
                boxShadow: "0 0 25px rgba(8,112,240,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}>
                <video
                    ref={localVideoref}
                    autoPlay
                    muted
                    playsInline
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover"
                    }}
                />
            </Box>

            <Typography sx={{
                color: "#94A3B8",
                fontSize: "12px",
                textAlign: "center"
            }}>
                Your camera preview will appear here.
            </Typography>

        </Box>

    </Box>
</Box>
 :
                <div className={styles.meetVideoContainer}>

                          {showModal ? 
                          
                          <div className={styles.chatRoom}>
                             <div className={styles.chatContainer}>
                        <div className={styles.chatHeading}>
                            <h1>Chat</h1>
                        </div>
                       
                            <div className={styles.chattingDisplay}>

                                {messages.length !== 0 ? messages.map((item, index) => {

                                    console.log(messages)
                                    
                                    return (
                                        <>
                                     {item.isMine?
                                        <div className={styles.myMessage} key={index}>
                                            <p className={styles.messageSender}>{item.sender}</p>
                                            <p className={styles.messageContent}>{item.data}</p>
                                        </div>:
                                        <div className={styles.otherMessage} key={index}>
                                            <p className={styles.messageSender}>{item.sender}</p>
                                            <p className={styles.messageContent}>{item.data}</p>
                                        </div>
                                     }
                                     </>
                                
                                        
                                    )
                                }) : <p>No Messages Yet</p>}


                            </div>
                                
                            <div className={styles.chattingArea}>
                                <TextField className={styles.chatInput} value={message} onChange={(e) => setMessage(e.target.value)} id="outlined-basic" label="Enter Your chat" variant="outlined" />
                                <Button  className={styles.sendButton} variant='contained' onClick={sendMessage}>Send</Button>
                            </div>

                               </div>
                        
                    </div> : <></>}
                    

                          <div className={styles.buttonContainers}>
                        <IconButton onClick={handleVideo} style={{ color: "white" }}>
                            {(video === true) ? <VideocamIcon /> : <VideocamOffIcon />}
                        </IconButton>
                        <IconButton onClick={handleEndCall} style={{ color: "red" }}>
                            <CallEndIcon  />
                        </IconButton>
                        <IconButton onClick={handleAudio} style={{ color: "white" }}>
                            {audio === true ? <MicIcon /> : <MicOffIcon />}
                        </IconButton>

                        {screenAvailable === true ?
                            <IconButton  onClick={handleScreen} style={{ color: "white" }}>
                                {screen === true ? <ScreenShareIcon /> : <StopScreenShareIcon />}
                            </IconButton> : <></>}

                        <Badge  badgeContent={newMessages} max={999} color='secondary'>
                            <IconButton  onClick={handleChat} style={{ color: "white" }}>
                                <ChatIcon />                        </IconButton>
                        </Badge>
                        

                    </div>

                    <video className={styles.meetUserVideo} ref={localVideoref} autoPlay  muted></video>
                    <div className={styles.conferenceView}>
                    {
                        videos.map((video)=>(
                            <div  key={video.socketId}>
                            <video data-socket={video.socketId} ref={ref=>{
                                if(ref && video.stream){
                                   ref.srcObject= video.stream;
                                }
                            }}
                            autoPlay 
                            ></video>
                            </div>
                            
                        ))
                    }</div>
                </div>}
        </div>
    )
}


export default VideoMeet;
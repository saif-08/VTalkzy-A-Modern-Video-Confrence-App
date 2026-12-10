import React from 'react';
import "../App.css"
import { Link, useNavigate } from 'react-router-dom'
function LandingPage() {
    const navigate=useNavigate();
    const randomPath=()=>{
        let path ="";
        for(let i=0;i<5;i++){
             path+=Math.floor(Math.random()*10);
        }
       return `/a${path[0]}d${path[1]}p${path[2]}r${path[3]}tt${path[4]}`;
    }
    return (
                <div className='landingPageContainer'>
            <nav>
                <div className='navHeader'>
                    <h2>VTalkZy</h2>
                </div>
                <div className='navlist'>
                    <p onClick={()=>{
                        navigate(randomPath());
                    }}>Join as Guest</p>
                    <p onClick={()=>{
                        navigate("/auth")
                    }}>Register</p>
                    <div  role='button' onClick={()=>{
                        navigate("/auth")
                    }}>
                        <p>Login</p>
                    </div>
                </div>
            </nav>


            <div className="landingMainContainer">
                <div>
                    <h1><span style={{ color: "#FF9839" }}>Connect</span> with your loved Ones</h1>

                    <p>Cover a distance by VTalkZy</p>
                    <div role='button'>
                        <Link to={"/auth"}>Get Started</Link>
                    </div>
                </div>
                <div>

                    <img src="/mobile.png" alt="" />

                </div>
            </div>



        </div>
     );
}
 
export default LandingPage;
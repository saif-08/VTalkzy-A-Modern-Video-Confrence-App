import axios from "axios";
import httpStatus from "http-status";
import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";



export const HistoryContext = createContext({});

const server_url = "http://localhost:8000";

const client = axios.create({
    baseURL: `${server_url}/api/v1/users`
})

export const HistoryProvider = ({ children }) => {
    const historyContext = useContext(HistoryContext);
    const navigate = useNavigate();

       const getHistoryOfUser = async () => {
        try {
            let request = await client.get("/get_all_activity", {
                params: {
                    token: localStorage.getItem("token")
                }
            });
            console.log(request.data);
            
            return request.data;
        } catch
         (err) {
            throw err;
        }
    }

    const addToUserHistory = async (meetingCode) => {
        try {
            let request = await client.post("/add_to_activity", {
                token: localStorage.getItem("token"),
                meeting_code: meetingCode
            });
            return request
        } catch (e) {
            throw e;
        }
    }
    const data={getHistoryOfUser,addToUserHistory};
      return (
        <HistoryContext.Provider value={data}>
            {children}
        </HistoryContext.Provider>
    )
}
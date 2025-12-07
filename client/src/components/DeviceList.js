import React, { useContext } from "react";
import { Context } from "../index";
import { observer } from "mobx-react-lite";
import {Row} from "react-bootstrap";
import DeviceItem from "./DeviceItem";

const DeviceList = observer(() => {
    const { device } = useContext(Context);

    return (
        <Row className="d-flex justify-content-start" style={{ display: "flex", flexWrap: "wrap", gap: "15px", margin: "15px 0px" }}>
            {device.devices.map((device) => (
                <DeviceItem key={device.id} device={device} />
            ))}
        </Row>
    );
});

export default DeviceList;

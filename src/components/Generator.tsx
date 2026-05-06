import { useState } from 'react'
import './Generator.css'
import { ClipboardFill } from 'react-bootstrap-icons';

function generateRandomNumber(numBytes: number): number {
  if (numBytes <= 0 || numBytes > 8) {
    throw new Error("Number of bytes must be between 1 and 8 inclusive.");
  }

  let result = 0;

  for (let i = 0; i < numBytes; i++) {
    const randomByte = Math.floor(Math.random() * 256);
    result = (result << 8) | randomByte;
  }

  result = result >>> 0;
  return result;
}

function convertToHexString(number: number, numBytes: number): string {
  let hexString = number.toString(16);

  const expectedLength = numBytes * 2;
  while (hexString.length < expectedLength) {
    hexString = '0' + hexString;
  }

  return hexString;
}

const processRandom = convertToHexString(generateRandomNumber(5), 5);
let incrementingCounter = generateRandomNumber(3);

type TimestampOverrideState = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  millisecond: number;
}

function pad(n: number, len = 2): string {
  return n.toString().padStart(len, '0');
}

function stateToIsoZ(s: TimestampOverrideState): string {
  return `${s.year}-${pad(s.month)}-${pad(s.day)}T${pad(s.hour)}:${pad(s.minute)}:${pad(s.second)}.${pad(s.millisecond, 3)}Z`;
}

function toDatetimeLocalValue(s: TimestampOverrideState): string {
  return `${s.year}-${pad(s.month)}-${pad(s.day)}T${pad(s.hour)}:${pad(s.minute)}`;
}

function utcStateFromDate(date: Date): TimestampOverrideState {
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    second: date.getUTCSeconds(),
    millisecond: date.getUTCMilliseconds(),
  };
}

function Generator() {
  const currentTime = new Date();

  const [objectId, setObjectId] = useState('');
  const [useCustomTimestamp, setUseCustomTimestamp] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [timestampOverrideState, setTimestampOverrideState] = useState<TimestampOverrideState>(
    utcStateFromDate(currentTime)
  );

  const generate = () => {
    let unixSecond: number;

    if (useCustomTimestamp) {
      const date = new Date(stateToIsoZ(timestampOverrideState));
      if (isNaN(date.getTime())) {
        setValidationError('Invalid date/time.');
        return;
      }
      unixSecond = Math.floor(date.getTime() / 1000);
      if (unixSecond < 0 || unixSecond > 4294967295) {
        setValidationError('Timestamp is outside the valid ObjectId range (1970–2106).');
        return;
      }
    } else {
      unixSecond = Math.floor((new Date()).getTime() / 1000);
    }

    setValidationError(null);
    let oid = '';
    oid += convertToHexString(unixSecond, 4);
    oid += processRandom;
    oid += convertToHexString(incrementingCounter++, 3);
    setObjectId(oid);
  };

  const toggleCustomTimestamp = () => {
    setUseCustomTimestamp(!useCustomTimestamp);
    setValidationError(null);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(objectId);
  };

  const trySetTimestampOverrideState = (newState: TimestampOverrideState) => {
    const date = new Date(stateToIsoZ(newState));
    if (!isNaN(date.getTime())) {
      setTimestampOverrideState(newState);
    }
  };

  const handleDatetimeLocalChange = (value: string) => {
    if (!value) return;
    // Append 'Z' to interpret the datetime-local value as UTC
    const date = new Date(value + 'Z');
    if (!isNaN(date.getTime())) {
      trySetTimestampOverrideState(utcStateFromDate(date));
    }
  };

  return (
    <>
      <div className="action-card card">
        <h4 className="card-header">ObjectId Generator</h4>
        <div className="card-body">
          <form>
            <div className="form-group">
              <label htmlFor="objectIdInput">ObjectId</label>
              <div className="input-group mb-3">
                <input type="text"
                  className="form-control disable-mouse-over"
                  placeholder="65c7d0cf172ca926799e21aa"
                  value={objectId}
                  disabled={true}
                  aria-label="objectId"
                />
                <div className="input-group-append">
                  <button className="btn btn-outline-secondary" type="button" onClick={copyToClipboard}><ClipboardFill /></button>
                </div>
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-block mt-10 full-width" onClick={generate}>Generate</button>
            {validationError && <p className="text-danger mt-2 mb-0">{validationError}</p>}
            <div className="mt-3">
              <button type="button" className="sub-text btn btn-link" onClick={toggleCustomTimestamp}>Set custom timestamp</button>
            </div>
            {useCustomTimestamp &&
              <div className="timestamp-section">
                <div className="timestamp-field">
                  <label htmlFor="customDatetimeLocal" className="timestamp-label">UTC datetime</label>
                  <input
                    type="datetime-local"
                    className="form-control form-control-sm"
                    id="customDatetimeLocal"
                    value={toDatetimeLocalValue(timestampOverrideState)}
                    onChange={(e) => handleDatetimeLocalChange(e.target.value)}
                  />
                </div>
                <div className="timestamp-divider">fine-tune</div>
                <div className="timestamp-grid">
                  <div className="timestamp-field">
                    <label htmlFor="customYear" className="timestamp-label">Year</label>
                    <input type="number" className="form-control form-control-sm" id="customYear"
                      value={timestampOverrideState.year}
                      onChange={(e) => trySetTimestampOverrideState({ ...timestampOverrideState, year: Number(e.target.value) })} />
                  </div>
                  <div className="timestamp-field">
                    <label htmlFor="customMonth" className="timestamp-label">Month</label>
                    <input type="number" className="form-control form-control-sm" id="customMonth"
                      value={timestampOverrideState.month}
                      onChange={(e) => trySetTimestampOverrideState({ ...timestampOverrideState, month: Number(e.target.value) })} />
                  </div>
                  <div className="timestamp-field">
                    <label htmlFor="customDay" className="timestamp-label">Day</label>
                    <input type="number" className="form-control form-control-sm" id="customDay"
                      value={timestampOverrideState.day}
                      onChange={(e) => trySetTimestampOverrideState({ ...timestampOverrideState, day: Number(e.target.value) })} />
                  </div>
                  <div className="timestamp-field">
                    <label htmlFor="customHour" className="timestamp-label">Hour</label>
                    <input type="number" className="form-control form-control-sm" id="customHour"
                      value={timestampOverrideState.hour}
                      onChange={(e) => trySetTimestampOverrideState({ ...timestampOverrideState, hour: Number(e.target.value) })} />
                  </div>
                  <div className="timestamp-field">
                    <label htmlFor="customMinute" className="timestamp-label">Minute</label>
                    <input type="number" className="form-control form-control-sm" id="customMinute"
                      value={timestampOverrideState.minute}
                      onChange={(e) => trySetTimestampOverrideState({ ...timestampOverrideState, minute: Number(e.target.value) })} />
                  </div>
                  <div className="timestamp-field">
                    <label htmlFor="customSecond" className="timestamp-label">Second</label>
                    <input type="number" className="form-control form-control-sm" id="customSecond"
                      value={timestampOverrideState.second}
                      onChange={(e) => trySetTimestampOverrideState({ ...timestampOverrideState, second: Number(e.target.value) })} />
                  </div>
                  <div className="timestamp-field timestamp-ms">
                    <label htmlFor="customMillisecond" className="timestamp-label">Millisecond</label>
                    <input type="number" className="form-control form-control-sm" id="customMillisecond"
                      value={timestampOverrideState.millisecond}
                      onChange={(e) => trySetTimestampOverrideState({ ...timestampOverrideState, millisecond: Number(e.target.value) })} />
                  </div>
                </div>
              </div>}
          </form>
        </div>
      </div>
    </>
  )
}

export default Generator

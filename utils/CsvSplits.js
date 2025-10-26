function splitCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i+1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

function setNested(obj, pathArr, value) {
  let cur = obj;
  for (let i = 0; i < pathArr.length; i++) {
    const key = pathArr[i];
    if (i === pathArr.length - 1) {
      cur[key] = value;
    } else {
      if (cur[key] == null || typeof cur[key] !== 'object') cur[key] = {};
      cur = cur[key];
    }
  }
}

function buildObjectFromRow(headers, rowValues) {
  const out = {};
  for (let i = 0; i < headers.length; i++) {
    const h = headers[i].trim();
    const v = rowValues[i] !== undefined ? rowValues[i].trim() : '';
    if (h === '') continue;
    const parts = h.split('.');
    setNested(out, parts, v);
  }
  return out;
}

export { splitCsvLine, setNested, buildObjectFromRow };

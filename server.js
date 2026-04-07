const http = require('http');
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 30000;

const UPLOAD_DIR = path.join(__dirname, 'uploads');
const DOWNLOAD_DIR = path.join(__dirname, 'public', 'download');

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
if (!fs.existsSync(DOWNLOAD_DIR)) {
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/request/csv', express.text({ type: 'text/csv' }));
app.use(express.static(path.join(__dirname, 'public')));

// 이미지 파일 목록
const imageFormats = {
    png: { ext: '.png', mime: 'image/png' },
    jpg: { ext: '.jpg', mime: 'image/jpeg' },
    gif: { ext: '.gif', mime: 'image/gif' },
    webp: { ext: '.webp', mime: 'image/webp' }
};

// 문서 파일 목록
const docTypes = {
    word: { ext: '.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
    xls: { ext: '.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    pdf: { ext: '.pdf', mime: 'application/pdf' },
    ppt: { ext: '.pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
    html: { ext: '.html', mime: 'text/html' },
    rtf: { ext: '.rtf', mime: 'application/rtf' },
    hwp: { ext: '.hwp', mime: 'application/x-hwp' }
};

// ============================================
// HTTP REQUEST - 요청 시나리오 페이지
// ============================================

function getRequestTextPage(req, res) {
    res.send(`<div class="test-content">
        <h2>1-1. 단순 POST TEXT 전송</h2>
        <p>application/x-www-form-urlencoded 형태로 텍스트 데이터를 전송합니다.</p>
        <form id="textForm" class="test-form">
            <div class="form-group"><label>제목:</label><input type="text" name="title" required placeholder="제목을 입력"></div>
            <div class="form-group"><label>내용:</label><textarea name="content" rows="4" placeholder="내용을 입력"></textarea></div>
            <button type="submit">TEXT 전송</button>
        </form>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>요청 정보</strong></p><ul><li>Method: POST</li><li>URL: /api/request/text</li><li>Content-Type: application/x-www-form-urlencoded</li></ul></div>
    </div>`);
}

function getRequestJsonPage(req, res) {
    res.send(`<div class="test-content">
        <h2>1-2. JSON 데이터 POST 전송</h2>
        <p>application/json 형태로 JSON 데이터를 전송합니다.</p>
        <form id="jsonForm" class="test-form">
            <div class="form-group"><label>JSON 데이터:</label><textarea id="jsonData" rows="8">{"name":"홍길동","email":"hong@test.com","age":25}</textarea></div>
            <button type="submit">JSON 전송</button>
        </form>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>요청 정보</strong></p><ul><li>Method: POST</li><li>URL: /api/request/json</li><li>Content-Type: application/json</li></ul></div>
    </div>`);
}

function getRequestXmlPage(req, res) {
    res.send(`<div class="test-content">
        <h2>1-3. XML 데이터 POST 전송</h2>
        <p>application/xml 형태로 XML 데이터를 전송합니다.</p>
        <form id="xmlForm" class="test-form">
            <div class="form-group"><label>XML 데이터:</label><textarea id="xmlData" rows="8"><users><user><name>홍길동</name><email>hong@test.com</email></user></users></textarea></div>
            <button type="submit">XML 전송</button>
        </form>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>요청 정보</strong></p><ul><li>Method: POST</li><li>URL: /api/request/xml</li><li>Content-Type: application/xml</li></ul></div>
    </div>`);
}

function getRequestImagePage(req, res) {
    res.send(`<div class="test-content">
        <h2>1-4. 이미지 파일 업로드</h2>
        <p>multipart/form-data 형태로 이미지 파일을 전송합니다.</p>
        <form id="imageForm" class="test-form" enctype="multipart/form-data">
            <div class="form-group"><label>이미지 이름:</label><input type="text" name="imageName" placeholder="이미지 설명"></div>
            <div class="form-group"><label>이미지 파일:</label><input type="file" name="imageFile" accept=".jpg,.jpeg,.png,.gif,.bmp,.webp"></div>
            <button type="submit">이미지 업로드</button>
        </form>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>요청 정보</strong></p><ul><li>Method: POST</li><li>URL: /api/request/image</li><li>Content-Type: multipart/form-data</li></ul></div>
    </div>`);
}

function getRequestDocPage(req, res) {
    res.send(`<div class="test-content">
        <h2>1-5. 문서 파일 업로드</h2>
        <p>multipart/form-data 형태로 문서 파일을 전송합니다.</p>
        <form id="docForm" class="test-form" enctype="multipart/form-data">
            <div class="form-group"><label>문서 파일:</label><input type="file" name="docFile" accept=".docx,.doc,.pptx,.ppt,.xlsx,.xls,.hwp,.rtf,.pdf"></div>
            <button type="submit">문서 업로드</button>
        </form>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>요청 정보</strong></p><ul><li>Method: POST</li><li>URL: /api/request/doc</li><li>Content-Type: multipart/form-data</li><li>Accept: .docx, .doc, .pptx, .ppt, .xlsx, .xls, .hwp, .rtf, .pdf</li></ul></div>
    </div>`);
}

function getRequestCsvPage(req, res) {
    res.send(`<div class="test-content">
        <h2>1-6. CSV 데이터 전송</h2>
        <p>text/csv 형태로 sample.csv 파일을 전송합니다.</p>
        <div class="test-form">
            <button type="button" id="csvUploadBtn">sample.csv 전송</button>
            <p style="margin-top:10px;color:#65676b;"><small>download/sample.csv 파일을 서버로 전송합니다.</small></p>
        </div>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>요청 정보</strong></p><ul><li>Method: POST</li><li>URL: /api/request/csv</li><li>Content-Type: text/csv</li><li>Body: download/sample.csv 파일 내용</li></ul></div>
    </div>`);
}

function getRequestFilePage(req, res) {
    res.send(`<div class="test-content">
        <h2>1-7. 파일/바이너리 업로드</h2>
        <p>임의의 파일을 바이너리 형태로 서버에 업로드합니다.</p>
        <form id="fileForm" class="test-form" enctype="multipart/form-data">
            <div class="form-group"><label>파일:</label><input type="file" name="anyFile" id="anyFileInput"></div>
            <button type="submit">파일 업로드</button>
        </form>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>요청 정보</strong></p><ul><li>Method: POST</li><li>URL: /api/request/file</li><li>Content-Type: multipart/form-data</li><li>Accept: 모든 파일 형식</li></ul></div>
    </div>`);
}

function getRequestMultiFilePage(req, res) {
    res.send(`<div class="test-content">
        <h2>1-8. 다중 파일 업로드</h2>
        <p>최대 3개의 파일을 동시에 서버에 업로드합니다.</p>
        <form id="multiFileForm" class="test-form" enctype="multipart/form-data">
            <div class="form-group"><label>파일 1:</label><input type="file" name="files" id="file1"></div>
            <div class="form-group"><label>파일 2:</label><input type="file" name="files" id="file2"></div>
            <div class="form-group"><label>파일 3:</label><input type="file" name="files" id="file3"></div>
            <button type="submit">3개 파일 업로드</button>
        </form>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>요청 정보</strong></p><ul><li>Method: POST</li><li>URL: /api/request/multifile</li><li>Content-Type: multipart/form-data</li><li>Accept: 모든 파일 형식</li></ul></div>
    </div>`);
}

// ============================================
// HTTP REQUEST - 요청 처리 API
// ============================================

function handleRequestText(req, res) {
    res.json({ success: true, message: 'TEXT 데이터 수신 성공', received: { ...req.body, timestamp: new Date().toISOString() } });
}

function handleRequestJson(req, res) {
    res.json({ success: true, message: 'JSON 데이터 수신 성공', received: { data: req.body, timestamp: new Date().toISOString() } });
}

function handleRequestXml(req, res) {
    res.json({ success: true, message: 'XML 데이터 수신 성공', received: { rawXml: req.body, timestamp: new Date().toISOString() } });
}

function handleRequestImage(req, res) {
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: '이미지 파일이 없습니다.' });
    res.json({ success: true, message: '이미지 업로드 성공', received: { originalName: file.originalname, size: file.size, mimetype: file.mimetype, path: file.path } });
}

function handleRequestDoc(req, res) {
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: '문서 파일이 없습니다.' });
    res.json({ success: true, message: '문서 업로드 성공', received: { originalName: file.originalname, size: file.size, mimetype: file.mimetype } });
}

function handleRequestCsv(req, res) {
    res.json({ success: true, message: 'CSV 데이터 수신 성공', received: { size: req.body.length, timestamp: new Date().toISOString() } });
}

function handleRequestFile(req, res) {
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: '파일이 없습니다.' });
    res.json({ success: true, message: '파일 업로드 성공', received: { originalName: file.originalname, size: file.size, mimetype: file.mimetype } });
}

function handleRequestMultiFile(req, res) {
    const files = req.files;
    if (!files || files.length === 0) return res.status(400).json({ success: false, message: '파일이 없습니다.' });
    const fileInfos = files.map(f => ({ originalName: f.originalname, size: f.size, mimetype: f.mimetype }));
    res.json({ success: true, message: '다중 파일 업로드 성공', received: { fileCount: files.length, files: fileInfos } });
}

// ============================================
// HTTP RESPONSE - 응답 시나리오 페이지
// ============================================

function getResponseTextPage(req, res) {
    res.send(`<div class="test-content">
        <h2>2-1. 단순 텍스트 응답</h2>
        <p>text/plain 형태로 텍스트 응답을 반환합니다.</p>
        <button onclick="fetchText()">텍스트 응답 받기</button>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>응답 정보</strong></p><ul><li>URL: /api/response/text</li><li>Content-Type: text/plain</li></ul></div>
    </div>`);
}

function getResponseJsonPage(req, res) {
    res.send(`<div class="test-content">
        <h2>2-2. JSON 응답</h2>
        <p>application/json 형태로 JSON 데이터를 반환합니다.</p>
        <button onclick="fetchJson()">JSON 응답 받기</button>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>응답 정보</strong></p><ul><li>URL: /api/response/json</li><li>Content-Type: application/json</li></ul></div>
    </div>`);
}

function getResponseHtmlPage(req, res) {
    res.send(`<div class="test-content">
        <h2>2-3. HTML 응답</h2>
        <p>text/html 형태로 HTML 데이터를 반환합니다.</p>
        <button onclick="fetchHtml()">HTML 응답 받기</button>
        <div id="response" class="response-box" style="display:none;"></div>
        <div id="html-preview" style="display:none;margin-top:15px;"></div>
        <div class="info-box"><p><strong>응답 정보</strong></p><ul><li>URL: /api/response/html</li><li>Content-Type: text/html</li></ul></div>
    </div>`);
}

function getResponseXmlPage(req, res) {
    res.send(`<div class="test-content">
        <h2>2-4. XML 응답</h2>
        <p>application/xml 형태로 XML 데이터를 반환합니다.</p>
        <button onclick="fetchXml()">XML 응답 받기</button>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>응답 정보</strong></p><ul><li>URL: /api/response/xml</li><li>Content-Type: application/xml</li></ul></div>
    </div>`);
}

function getResponseImagePage(req, res) {
    const buttons = Object.keys(imageFormats).map(f => `<button onclick="fetchImage('${f}')">${f.toUpperCase()} 이미지</button>`).join('');
    const fileList = Object.entries(imageFormats).map(([k, v]) => `<li>.${k} - ${v.mime}</li>`).join('');
    res.send(`<div class="test-content">
        <h2>2-5. 이미지 다운로드</h2>
        <p>download 폴더에 있는 이미지 파일을 반환합니다.</p>
        <div class="image-formats">${buttons}</div>
        <div id="image-preview" style="margin-top:15px;"></div>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>download 폴더 파일</strong></p><ul>${fileList}</ul></div>
    </div>`);
}

function getResponseDocPage(req, res) {
    const buttons = Object.keys(docTypes).map(t => `<button onclick="fetchDoc('${t}')">${t.toUpperCase()} (.${docTypes[t].ext.replace('.', '')})</button>`).join('');
    const fileList = Object.entries(docTypes).map(([k, v]) => `<li>.${v.ext.replace('.', '')} - ${v.mime}</li>`).join('');
    res.send(`<div class="test-content">
        <h2>2-6. 문서 다운로드</h2>
        <p>download 폴더에 있는 문서 파일을 반환합니다.</p>
        <div class="doc-buttons">${buttons}</div>
        <div id="doc-preview" style="margin-top:15px;"></div>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>download 폴더 파일</strong></p><ul>${fileList}</ul></div>
    </div>`);
}

function getResponseCsvPage(req, res) {
    res.send(`<div class="test-content">
        <h2>2-7. CSV 응답</h2>
        <p>text/csv 형태로 CSV 데이터를 반환합니다.</p>
        <button onclick="fetchCsvText()">CSV 텍스트 보기</button>
        <button onclick="fetchCsvTable()">CSV 테이블 보기</button>
        <div id="csv-preview" style="margin-top:15px;"></div>
        <div id="response" class="response-box" style="display:none;"></div>
        <div class="info-box"><p><strong>download 폴더 파일</strong></p><ul><li>sample.csv</li></ul></div>
    </div>`);
}

function getResponseErrorPage(req, res) {
    res.send(`<div class="test-content">
        <h2>2-8. 에러 응답</h2>
        <p>다양한 HTTP 에러 코드를 반환합니다.</p>
        <div class="error-buttons">
            <button onclick="fetchError(400)">400 Bad Request</button>
            <button onclick="fetchError(401)">401 Unauthorized</button>
            <button onclick="fetchError(403)">403 Forbidden</button>
            <button onclick="fetchError(404)">404 Not Found</button>
            <button onclick="fetchError(500)">500 Internal Server Error</button>
        </div>
        <div id="response" class="response-box" style="display:none;"></div>
    </div>`);
}

// ============================================
// HTTP RESPONSE - 응답 처리 API
// ============================================

function handleResponseText(req, res) {
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.send('HTTP Payload Test Server\n这只是测试文本响应。\ntimestamp: ' + new Date().toISOString());
}

function handleResponseJson(req, res) {
    res.json({ status: 'success', message: 'JSON 응답 성공', data: { items: [{ id: 1, name: '상품 A', price: 10000 }, { id: 2, name: '상품 B', price: 20000 }], serverTime: new Date().toISOString() } });
}

function handleResponseHtml(req, res) {
    res.set('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Dynamic HTML</title></head><body><h2>서버에서 동적으로 생성된 HTML</h2><p>현재 시간: ${new Date().toLocaleString()}</p></body></html>`);
}

function handleResponseXml(req, res) {
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.send(`<?xml version="1.0" encoding="UTF-8"?><catalog><book><title>Node.js 프로그래밍</title><author>홍길동</author><price>35000</price></book></catalog>`);
}

function handleResponseImage(req, res) {
    const format = req.params.format || 'png';
    const config = imageFormats[format];
    if (!config) return res.status(400).json({ error: 'Invalid format' });
    
    const filePath = path.join(DOWNLOAD_DIR, 'sample' + config.ext);
    if (fs.existsSync(filePath)) {
        res.set('Content-Type', config.mime);
        res.sendFile(filePath);
    } else {
        res.status(404).json({ error: 'File not found', path: filePath });
    }
}

function handleResponseDoc(req, res) {
    const type = req.params.type;
    const config = docTypes[type];
    if (!config) return res.status(400).json({ error: 'Invalid type' });
    
    const filePath = path.join(DOWNLOAD_DIR, 'sample' + config.ext);
    if (fs.existsSync(filePath)) {
        res.set('Content-Type', config.mime);
        res.sendFile(filePath);
    } else {
        res.status(404).json({ error: 'File not found', path: filePath });
    }
}

function handleResponseCsv(req, res) {
    const filePath = path.join(DOWNLOAD_DIR, 'sample.csv');
    if (fs.existsSync(filePath)) {
        res.set('Content-Type', 'text/csv; charset=utf-8');
        res.sendFile(filePath);
    } else {
        res.set('Content-Type', 'text/csv; charset=utf-8');
        res.send('이름,나이,직업\n홍길동,25,개발자\n김철수,30,디자이너');
    }
}

function handleResponseError(req, res) {
    const code = parseInt(req.params.code) || 404;
    const messages = { 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 500: 'Internal Server Error' };
    res.status(code).json({ error: true, status: code, message: messages[code] || 'Unknown Error', timestamp: new Date().toISOString() });
}

// ============================================
// 라우팅 설정
// ============================================

app.get('/req/text', getRequestTextPage);
app.get('/req/json', getRequestJsonPage);
app.get('/req/xml', getRequestXmlPage);
app.get('/req/image', getRequestImagePage);
app.get('/req/doc', getRequestDocPage);
app.get('/req/csv', getRequestCsvPage);
app.get('/req/file', getRequestFilePage);
app.get('/req/multifile', getRequestMultiFilePage);

app.post('/api/request/text', handleRequestText);
app.post('/api/request/json', handleRequestJson);
app.post('/api/request/xml', handleRequestXml);
app.post('/api/request/image', upload.single('imageFile'), handleRequestImage);
app.post('/api/request/doc', upload.single('docFile'), handleRequestDoc);
app.post('/api/request/csv', handleRequestCsv);
app.post('/api/request/file', upload.single('anyFile'), handleRequestFile);
app.post('/api/request/multifile', upload.array('files', 3), handleRequestMultiFile);

app.get('/res/text', getResponseTextPage);
app.get('/res/json', getResponseJsonPage);
app.get('/res/html', getResponseHtmlPage);
app.get('/res/xml', getResponseXmlPage);
app.get('/res/image', getResponseImagePage);
app.get('/res/doc', getResponseDocPage);
app.get('/res/csv', getResponseCsvPage);
app.get('/res/error', getResponseErrorPage);

app.get('/api/response/text', handleResponseText);
app.get('/api/response/json', handleResponseJson);
app.get('/api/response/html', handleResponseHtml);
app.get('/api/response/xml', handleResponseXml);
app.get('/api/response/image/:format', handleResponseImage);
app.get('/api/response/doc/:type', handleResponseDoc);
app.get('/api/response/csv', handleResponseCsv);
app.get('/api/response/error/:code', handleResponseError);

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.use((req, res) => res.status(404).json({ error: true, status: 404, message: 'Page Not Found' }));

app.listen(PORT, () => console.log(`HTTP Payload Test Server running at http://localhost:${PORT}`));

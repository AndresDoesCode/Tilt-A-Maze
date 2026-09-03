const API_BASE = "http://localhost:5001"

// What do we need for a request function?

//A usual request should have a
// method: 'POST',
// headers: {'Content-Type': 'application/json'},
// body: {''}

async function request(path, {method = 'GET', body = undefined} = {}){
    // Here we preform the fetch
    const resp = await fetch(`${API_BASE}/${path}`,
        {
            method: method,
            headers: {'Content-Type': 'application/json'},
            body: body ? JSON.stringify(body) : undefined
        }
    )

    // Here we gaurd against possible complications
    if (!resp.ok){
        const errData = await resp.json().catch(() => null);
        throw new Error(errData?.error || `Request failed with status ${resp.status}`);
    }

    // Here we return the response
    return resp.json();
}

export const authAPI = {
    test: () => request('Test'),
    register: (username, password) => request('signup', { method: 'POST', body: { username, password }}),
    login: (username, password) => request('login', { method: 'POST', body: { username, password }})
}
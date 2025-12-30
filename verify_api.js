import axios from 'axios';

const API_URL = 'http://localhost:3001/api/floorplan';

async function test() {
  try {
    console.log('Testing GET...');
    const getRes = await axios.get(API_URL);
    console.log('GET Status:', getRes.status);
    console.log('GET Data:', getRes.data);

    console.log('Testing POST...');
    const postRes = await axios.post(API_URL, {
      id: 'test-plan',
      version: 99,
      items: [{ id: '1', type: 'rect', x: 0, y: 0, fill: 'red' }]
    });
    console.log('POST Status:', postRes.status);
    console.log('POST Data:', postRes.data);

    console.log('Verification Success!');
  } catch (err) {
    console.error('Verification Failed:', err.message);
    if (axios.isAxiosError(err) && err.response) {
      console.error('Response:', err.response.data);
    }
  }
}

test();

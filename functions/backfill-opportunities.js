import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {publishListing} from './marketplace.js';

const projectId=process.argv[2];
if(!projectId)throw Error('Provide the target Firebase project ID');
const db=getFirestore(initializeApp({projectId}));
for(const source of ['requests','events']){
  let count=0;
  for await(const snapshot of db.collection(source).select().stream()){
    await publishListing(db,source,snapshot.id);
    count++;
  }
  console.log(`${source}: ${count} checked`);
}

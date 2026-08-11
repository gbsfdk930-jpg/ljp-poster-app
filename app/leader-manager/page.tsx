"use client";

import { useEffect, useState } from "react";


type Leader = {
  id:number;
  name:string;
  position:string;
  photo:string;
};


export default function LeaderManager(){


const [name,setName] = useState("");
const [position,setPosition] = useState("");
const [photo,setPhoto] = useState("");

const [leaders,setLeaders] = useState<Leader[]>([]);





useEffect(()=>{

const saved = localStorage.getItem("leaders");

if(saved){

setLeaders(JSON.parse(saved));

}

},[]);






function uploadPhoto(
e:React.ChangeEvent<HTMLInputElement>
){


const file = e.target.files?.[0];


if(file){


const reader = new FileReader();


reader.onload = ()=>{

setPhoto(
reader.result as string
);

};


reader.readAsDataURL(file);


}


}






function saveLeader(){


if(!name || !position || !photo){

alert("Please fill all details");

return;

}



const newLeader:Leader = {


id:Date.now(),

name:name,

position:position,

photo:photo


};





const updated = [

...leaders,

newLeader

];





setLeaders(updated);



localStorage.setItem(

"leaders",

JSON.stringify(updated)

);





setName("");

setPosition("");

setPhoto("");



alert("Leader Saved");


}







function deleteLeader(id:number){


const updated =
leaders.filter(
(item)=>item.id !== id
);


setLeaders(updated);


localStorage.setItem(

"leaders",

JSON.stringify(updated)

);


}






return (

<div className="min-h-screen bg-gray-100 p-8">


<h1 className="text-4xl font-bold text-red-600 mb-8">

📸 Leader Photo Manager

</h1>




<div className="bg-white p-8 rounded-2xl shadow-xl max-w-xl">


<h2 className="text-2xl font-bold mb-5">

Add New Leader

</h2>




<input

type="file"

accept="image/*"

onChange={uploadPhoto}

className="w-full border p-3 rounded-lg mb-4"

/>





<input

type="text"

placeholder="Leader Name"

value={name}

onChange={(e)=>setName(e.target.value)}

className="w-full border p-3 rounded-lg mb-4"

/>





<input

type="text"

placeholder="Position"

value={position}

onChange={(e)=>setPosition(e.target.value)}

className="w-full border p-3 rounded-lg mb-4"

/>





{photo && (

<img

src={photo}

className="w-32 h-32 rounded-full object-cover mb-4"

/>

)}





<button

onClick={saveLeader}

className="bg-red-600 text-white px-6 py-3 rounded-lg"

>

Save Leader

</button>



</div>







<h2 className="text-3xl font-bold mt-10 mb-5">

Saved Leaders

</h2>






<div className="grid md:grid-cols-3 gap-5">



{leaders.map((leader)=>(


<div

key={leader.id}

className="bg-white p-5 rounded-xl shadow text-center"

>



<img

src={leader.photo}

alt={leader.name}

className="w-32 h-32 rounded-full object-cover mx-auto"

/>





<h3 className="font-bold mt-3">

{leader.name}

</h3>





<p>

{leader.position}

</p>





<button

onClick={()=>deleteLeader(leader.id)}

className="mt-3 bg-red-500 text-white px-4 py-2 rounded-lg"

>

Delete

</button>



</div>


))}



</div>



</div>

);


}
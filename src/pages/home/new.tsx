import {useEffect, useState} from "react";
import ProgressBar from "@components/common/ProgressBar"
import FormStep1 from "@components/home/new/FormStep1";
import NavbarBack from "@components/common/NavbarBack";
import FormStep2 from "@components/home/new/FormStep2";
import FormStep3 from "@components/home/new/FormStep3";
import FormStep4 from "@components/home/new/FormStep4";
import {useRouter} from "next/router";
import {Home} from "@models/home"
import {incrementPoint, } from "@remote/user";
import {User} from "@models/user";
import {createHome, createHomeForm} from "@remote/home";
import styled from "@emotion/styled";

const LAST_STEP = 3
const updateStateWithSpread = (setState: any, updatedValues: any) => {
    setState((prevState: any) => ({
        ...prevState,
        ...updatedValues,
    }));
};
function HomeNew(){
    const router = useRouter();
    const [step, setStep] = useState(0)
    const [point, setPoint] = useState(0)
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [id, setId] = useState("")
    let uid = router.query.uid;

    useEffect(() => {
        if (typeof window !== "undefined") {
            uid = localStorage.getItem("uid") || uid
            setId(uid as string)
        }
    }, [])

    const [editHome, setEditHome] = useState({
        homeZipCd: "",
        name: "",
        homeG: "",
        per: 0,
        homeAddr: "",
        homeRoadAddr: "",
        cntn: "",
        inid: "",
        homeTotal: 0,
        homeTrfc: 0,
        homeClean: 0,
        homeFclty: 0,
        homeEnvrn: 0,
        filePath1: "",
        filePath2: "",
        filePath3: "",
    })

    const handleGroupChange = (value: string) => {
        setEditHome((prevUser) => ({
            ...prevUser,
            homeG: value,
        }));
    };
    const handlePerChange = (value: number) => {
        setEditHome((prevUser) => ({
            ...prevUser,
            homeTotal: value, // Assuming age is a number
        }));
    };

    /*callback method*/
    const handleStep1 = (form: any) =>{
        updateStateWithSpread(setEditHome,{
            name: form.name,
            homeAddr: form.homeAddr,
            homeRoadAddr: form.homeRoadAddr
        })
        /*handleNameChange(form.name)
        handleAddrChange(form.homeAddr)*/
        setStep(step+1)
    }
    const handleStep2 = (form: any) =>{
        updateStateWithSpread(setEditHome,{
            homeG: form.homeG,
            per: form.per
        })
        setStep(step+1)
    }

    const handleStep3 = (form: any, myPoint: number, imageFiles: File[]) =>{
        updateStateWithSpread(setEditHome,{
            cntn: form.cntn,
            homeTotal: form.homeTotal,
            homeTrfc: form.homeTrfc,
            homeClean: form.homeClean,
            homeFclty: form.homeFclty,
            homeEnvrn: form.homeEnvrn,
            inid: id||"",
            filePath1: "",
            filePath2: "",
            filePath3: "",
        })
        setPoint(myPoint)
        setImageFiles(imageFiles)
        setStep(step+1)
    }

    const handleStep4 = (obj: Home, myPoint: number, images: File[]) =>{
        create(obj, myPoint, images)
    }

    async function create(obj: Home, myPoint: number, images: File[]) {
        const objForm: FormData = new FormData();
        images.forEach((image) => {
            if (image instanceof File && image.size > 0) {
                objForm.append("files", image);
            }
        });
        objForm.append("home", new Blob([JSON.stringify(obj)], {
            type: "application/json"
        }));
        const data = await createHomeForm(objForm)

        await incrementPoint(id, point)
        if(data.id!==undefined){
            console.log(`/home/${data.id}`)
            router.replace(`/home/${data.id}`)
        }else{
            router.replace(`/`)
        }

    }

    return (
        <Container>
            {step !==3 ? <NavbarBack title="후기 작성" onNext={()=>{
                if(step>=1) setStep(step-1)
                if(step==0) router.back()
            }}/>: null}

            {step !==3 ? <ProgressBar progress={step/LAST_STEP}/> : null}

            {step === 0 ? <FormStep1 onNext={handleStep1}/> : null}

            {step === 1 ? <FormStep2 setHome={editHome} onNext={handleStep2}/> : null}

            {step === 2 ? <FormStep3 setHome={editHome} onNext={handleStep3}/> : null}

            {step === 3 ? <FormStep4 setHome={editHome} setPoint={point} setImage={imageFiles} onNext={handleStep4}/> : null}
        </Container>
    )
}

const Container = styled.div`
    background-color: white;
    max-width: 390px;
    width: 100%;
    height: 100vh;
    position: relative;
`
export default HomeNew
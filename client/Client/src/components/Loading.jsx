import { Atom } from "react-loading-indicators";


const Loading = () => {
    return (
        <div className="w-screen h-fit mt-24 ml-2 md:-ml-32 flex justify-center items-center">
             <Atom text="Loading..." color={"#1E90FF"} size={"large"} />
        </div>

    )
}

export default Loading;
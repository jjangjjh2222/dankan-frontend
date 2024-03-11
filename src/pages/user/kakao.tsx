import {NextPage} from 'next';
import {useRouter} from 'next/router';
import {useCallback, useEffect} from 'react';
import axios from "axios";
import {getExistsByUserKakao, getExistsByUsername} from "@remote/user";
import {User} from "@models/user"
import CircularProgress from '@mui/material/CircularProgress';
import styled from "@emotion/styled";
import {css} from "@emotion/react";

interface ResponseType {
    ok: boolean;
    error?: any;
}

interface TokenResponse {
    token_type: string;
    access_token: string;
    refresh_token: string;
    id_token: string;
    expires_in: number;
    refresh_token_expires_in: string;
    scope: string;
}

interface UserInfo {
    id: number;
    connected_at: string;
    properties: {
        nickname: string;
        profile_image?: string; // 640x640
        thumbnail_image?: string; // 110x110
    };
}

async function getTokenFromKakao(authCode: string | string[]) {
    const redirectUri = 'https://dankan-kr.web.app/user/kakao'
    //const redirectUri = 'http://localhost:3000/user/kakao'
    const tokenUrl = `https://kauth.kakao.com/oauth/token?grant_type=authorization_code&client_id=3146eccdc2aeec4b00eb16139b35fd70&redirect_uri=${redirectUri}&code=${authCode}`;
    const response: TokenResponse = await fetch(tokenUrl, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
    }).then((res) => res.json());
    return response;
}

async function getUserFromKakao({access_token}: TokenResponse) {
    const userInfoUrl = 'https://kapi.kakao.com/v2/user/me';
    const response: UserInfo = await fetch(userInfoUrl, {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${access_token}`,
        },
    }).then((res) => res.json());
    return response;
}

const Kakao: NextPage = () => {
    const router = useRouter();
    const {code: authCode, error: kakaoServerError} = router.query;
    const loginHandler = useCallback(
        async (code: string | string[]) => {
            const token = await getTokenFromKakao(code)
            const data = await getUserFromKakao(token)
            checkedKakao(data)
        },
        [router]
    );

    useEffect(() => {
        if (authCode) {
            loginHandler(authCode);
        } else if (kakaoServerError) {
            router.push('/user/signin');
        }
    }, [loginHandler, authCode, kakaoServerError, router]);

    async function checkedKakao(user: UserInfo) {
        const data = await getExistsByUserKakao(String(user.id))
        if (!data.exists) {
            router.replace({
                pathname:"/user/new",
                query: {
                    email: user.id,
                    nime: user.properties.nickname,
                    sso : "Y"
                },
            }, "/user/new")
        } else {
            const user: User = data.extra
            localStorage.setItem("sso", "Y")
            localStorage.setItem("uid", user.cifNo||"")
            router.replace({
                pathname:"/",
            }, "/")
        }
    }

    return (
        <Container>
            <div css={style}>
                <CircularProgress color="primary" />
            </div>
        </Container>
    );
};
const Container = styled.div`
    background-color: white;
    max-width: 390px;
    width: 100%;
    height: 100vh;
    position: relative;
`
const style = css`
    padding-top:400px;
    display: flex;
    justify-content: center; /* 수평 가운데 정렬 */
`
export default Kakao